import re
from datetime import datetime, timezone
from pymongo.errors import DuplicateKeyError
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from apps.database.mongo import get_db, serialize_doc, to_object_id
from apps.utils.jwt_utils import hash_password, check_password, generate_tokens, decode_token
from apps.utils.auth_decorators import jwt_required

EMAIL_REGEX = re.compile(r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$')


def _serialize_user_with_profile(db, user_doc):
    serialized_user = serialize_doc(user_doc)
    serialized_user.pop('password_hash', None)
    user_id = user_doc['_id']
    role = user_doc.get('role')
    if role == 'farmer':
        farmer_prof = db.farmer_profiles.find_one({'user_id': user_id})
        serialized_user['farmer_profile'] = serialize_doc(farmer_prof)
    elif role == 'consumer':
        consumer_prof = db.consumer_profiles.find_one({'user_id': user_id})
        serialized_user['consumer_profile'] = serialize_doc(consumer_prof)
    return serialized_user


def _revoke_token_payload(db, payload):
    jti = payload.get('jti')
    if not jti:
        return
    exp_ts = payload.get('exp')
    expires_at = (
        datetime.fromtimestamp(exp_ts, tz=timezone.utc)
        if exp_ts
        else datetime.now(timezone.utc)
    )
    try:
        db.revoked_tokens.update_one(
            {'jti': jti},
            {
                '$setOnInsert': {
                    'jti': jti,
                    'user_id': payload.get('user_id'),
                    'token_type': payload.get('token_type'),
                    'expires_at': expires_at,
                    'revoked_at': datetime.now(timezone.utc),
                }
            },
            upsert=True,
        )
    except DuplicateKeyError:
        pass


@api_view(['POST'])
def register_view(request):
    db = get_db()
    data = request.data

    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''
    confirm_password = data.get('confirm_password')
    name = (data.get('name') or '').strip()
    role = (data.get('role') or 'consumer').strip().lower()
    phone = (data.get('phone') or '').strip()

    if role == 'admin':
        return Response(
            {'error': 'Public administrator registration is disabled. Admin accounts must be provisioned securely.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    if role not in ['farmer', 'consumer']:
        return Response(
            {'error': 'Role must be either farmer or consumer.'},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not name or len(name) < 2:
        return Response({'error': 'Full name must be at least 2 characters.'}, status=status.HTTP_400_BAD_REQUEST)

    if not email or not EMAIL_REGEX.match(email):
        return Response({'error': 'Please enter a valid email address.'}, status=status.HTTP_400_BAD_REQUEST)

    phone_digits = re.sub(r'\D', '', phone)
    if not phone or len(phone_digits) < 7:
        return Response({'error': 'Please provide a valid phone number.'}, status=status.HTTP_400_BAD_REQUEST)

    if not password or len(password) < 6:
        return Response({'error': 'Password must be at least 6 characters.'}, status=status.HTTP_400_BAD_REQUEST)

    if confirm_password is not None and password != confirm_password:
        return Response({'error': 'Password and confirm password do not match.'}, status=status.HTTP_400_BAD_REQUEST)

    if db.users.find_one({'email': email}):
        return Response({'error': 'An account with this email address already exists.'}, status=status.HTTP_400_BAD_REQUEST)

    street = (data.get('street') or '').strip()
    city = (data.get('city') or '').strip()
    state = (data.get('state') or '').strip()
    pincode = (data.get('pincode') or '').strip()
    location_str = (data.get('farm_location') or data.get('location') or f"{city}, {state}".strip(', ')).strip()

    if role == 'farmer':
        farm_name = (data.get('farm_name') or '').strip()
        farming_type = (data.get('farming_type') or '').strip()
        if not farm_name:
            return Response({'error': 'Farm name is required for farmer registration.'}, status=status.HTTP_400_BAD_REQUEST)
        if not location_str:
            return Response({'error': 'Farm location (or city/state) is required for farmer registration.'}, status=status.HTTP_400_BAD_REQUEST)
        if not farming_type:
            return Response({'error': 'Farming method/information is required for farmer registration.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            farm_size_acres = float(data.get('farm_size_acres') or 1.0)
            if farm_size_acres <= 0:
                return Response({'error': 'Farm size must be greater than zero.'}, status=status.HTTP_400_BAD_REQUEST)
        except (ValueError, TypeError):
            return Response({'error': 'Farm size must be a valid number.'}, status=status.HTTP_400_BAD_REQUEST)

    now = datetime.now(timezone.utc)
    hashed = hash_password(password)

    user_doc = {
        'email': email,
        'password_hash': hashed,
        'name': name,
        'phone': phone,
        'role': role,
        'avatar': data.get('avatar') or f'https://api.dicebear.com/7.x/initials/svg?seed={name}',
        'address': {
            'street': street,
            'city': city,
            'state': state,
            'pincode': pincode,
            'location_str': location_str,
        },
        'is_verified': True if role == 'consumer' else False,
        'status': 'active',
        'created_at': now,
        'updated_at': now,
    }

    try:
        res = db.users.insert_one(user_doc)
    except DuplicateKeyError:
        return Response({'error': 'An account with this email address already exists.'}, status=status.HTTP_400_BAD_REQUEST)

    user_id = res.inserted_id
    user_doc['_id'] = user_id

    # Create role-specific profile
    if role == 'farmer':
        farmer_profile = {
            'user_id': user_id,
            'farm_name': (data.get('farm_name') or '').strip(),
            'farm_location': location_str,
            'state': state,
            'farm_size_acres': farm_size_acres,
            'experience_years': int(data.get('experience_years') or 1),
            'farming_type': (data.get('farming_type') or '').strip(),
            'certification_no': (data.get('certification_no') or '').strip(),
            'id_proof_url': data.get('id_proof_url') or '',
            'verification_status': 'pending',
            'verification_notes': 'Documents submitted during registration.',
            'bank_details': {
                'account_holder': name,
                'account_number': data.get('account_number', ''),
                'ifsc_code': data.get('ifsc_code', ''),
                'bank_name': data.get('bank_name', ''),
            },
            'bio': (data.get('bio') or '').strip() or 'Dedicated to cultivating fresh, traceable farm produce.',
            'rating': 5.0,
            'total_reviews': 0,
            'total_sales_count': 0,
            'total_revenue': 0.0,
            'created_at': now,
        }
        db.farmer_profiles.insert_one(farmer_profile)
    else:
        delivery_addresses = []
        if any([street, city, state, pincode]):
            delivery_addresses.append({
                'id': 'addr_default',
                'label': 'Home',
                'street': street,
                'city': city,
                'state': state,
                'pincode': pincode,
                'phone': phone,
            })
        consumer_profile = {
            'user_id': user_id,
            'buyer_type': data.get('buyer_type', 'Individual'),
            'business_name': (data.get('business_name') or '').strip(),
            'delivery_addresses': delivery_addresses,
            'created_at': now,
        }
        db.consumer_profiles.insert_one(consumer_profile)

    tokens = generate_tokens(user_doc)
    serialized_user = _serialize_user_with_profile(db, user_doc)

    return Response(
        {
            'message': 'Account registered successfully',
            'tokens': tokens,
            'user': serialized_user,
        },
        status=status.HTTP_201_CREATED,
    )


@api_view(['POST'])
def login_view(request):
    db = get_db()
    data = request.data
    email = (data.get('email') or '').strip().lower()
    password = data.get('password') or ''
    remember_me = bool(data.get('remember_me', False))

    if not email or not password:
        return Response({'error': 'Email and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

    user = db.users.find_one({'email': email})
    if not user or not check_password(password, user.get('password_hash', '')):
        return Response({'error': 'Invalid email or password.'}, status=status.HTTP_401_UNAUTHORIZED)

    if user.get('status') == 'suspended':
        return Response({'error': 'This account has been suspended by administration.'}, status=status.HTTP_403_FORBIDDEN)

    tokens = generate_tokens(user, remember_me=remember_me)
    serialized_user = _serialize_user_with_profile(db, user)

    return Response(
        {
            'message': 'Login successful',
            'tokens': tokens,
            'user': serialized_user,
        }
    )


@api_view(['POST'])
def refresh_token_view(request):
    refresh_token = request.data.get('refresh')
    if not refresh_token:
        return Response({'error': 'Refresh token is required.'}, status=status.HTTP_400_BAD_REQUEST)

    payload = decode_token(refresh_token)
    if 'error' in payload or payload.get('token_type') != 'refresh':
        return Response({'error': 'Invalid or expired refresh token.'}, status=status.HTTP_401_UNAUTHORIZED)

    db = get_db()
    jti = payload.get('jti')
    if jti and db.revoked_tokens.find_one({'jti': jti}):
        return Response({'error': 'Refresh token has been revoked.'}, status=status.HTTP_401_UNAUTHORIZED)

    user = db.users.find_one({'_id': to_object_id(payload.get('user_id'))})
    if not user:
        return Response({'error': 'User not found.'}, status=status.HTTP_401_UNAUTHORIZED)

    if user.get('status') == 'suspended':
        return Response({'error': 'This account has been suspended by administration.'}, status=status.HTTP_403_FORBIDDEN)

    _revoke_token_payload(db, payload)
    new_tokens = generate_tokens(user, remember_me=bool(payload.get('remember_me', False)))
    return Response({'tokens': new_tokens})


@api_view(['POST'])
def logout_view(request):
    db = get_db()
    auth_header = request.headers.get('Authorization', '')
    if auth_header.startswith('Bearer '):
        access_token = auth_header.split(' ', 1)[1].strip()
        access_payload = decode_token(access_token)
        if 'error' not in access_payload:
            _revoke_token_payload(db, access_payload)

    refresh_token = request.data.get('refresh')
    if refresh_token:
        refresh_payload = decode_token(refresh_token)
        if 'error' not in refresh_payload:
            _revoke_token_payload(db, refresh_payload)

    return Response({'message': 'Logged out successfully.'})


@api_view(['GET'])
@jwt_required
def me_view(request):
    db = get_db()
    return Response({'user': _serialize_user_with_profile(db, request.user)})


@api_view(['GET', 'PUT'])
@jwt_required
def profile_view(request):
    db = get_db()
    user_id = request.user['_id']

    if request.method == 'GET':
        user = db.users.find_one({'_id': user_id})
        return Response(_serialize_user_with_profile(db, user))

    elif request.method == 'PUT':
        data = request.data
        existing_addr = request.user.get('address', {})
        street = data.get('street', existing_addr.get('street', ''))
        city = data.get('city', existing_addr.get('city', ''))
        state = data.get('state', existing_addr.get('state', ''))
        pincode = data.get('pincode', existing_addr.get('pincode', ''))

        update_user = {
            'name': (data.get('name') or request.user.get('name', '')).strip(),
            'phone': (data.get('phone') or request.user.get('phone', '')).strip(),
            'avatar': data.get('avatar', request.user.get('avatar')),
            'address': {
                'street': street,
                'city': city,
                'state': state,
                'pincode': pincode,
                'location_str': f"{city}, {state}".strip(', '),
            },
            'updated_at': datetime.now(timezone.utc),
        }
        db.users.update_one({'_id': user_id}, {'$set': update_user})

        if request.user.get('role') == 'farmer':
            update_farmer = {
                'farm_name': data.get('farm_name'),
                'farm_location': data.get('farm_location', data.get('city')),
                'farming_type': data.get('farming_type'),
                'bio': data.get('bio'),
                'certification_no': data.get('certification_no'),
                'id_proof_url': data.get('id_proof_url'),
            }
            clean_farmer = {k: v for k, v in update_farmer.items() if v is not None}
            if clean_farmer:
                db.farmer_profiles.update_one({'user_id': user_id}, {'$set': clean_farmer})

        updated_user = db.users.find_one({'_id': user_id})
        res_data = _serialize_user_with_profile(db, updated_user)
        return Response({'message': 'Profile updated successfully', 'user': res_data})
