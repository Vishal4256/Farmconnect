from datetime import datetime, timezone
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from apps.database.mongo import get_db, serialize_doc, to_object_id
from apps.utils.jwt_utils import hash_password, check_password, generate_tokens, decode_token
from apps.utils.auth_decorators import jwt_required

@api_view(['POST'])
def register_view(request):
    db = get_db()
    data = request.data
    
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    name = data.get('name', '').strip()
    role = data.get('role', 'consumer').lower()
    phone = data.get('phone', '').strip()
    
    if not email or not password or not name:
        return Response({'error': 'Name, email, and password are required fields.'}, status=status.HTTP_400_BAD_REQUEST)
    
    if role not in ['farmer', 'consumer', 'admin']:
        return Response({'error': 'Role must be farmer, consumer, or admin.'}, status=status.HTTP_400_BAD_REQUEST)
    
    if db.users.find_one({'email': email}):
        return Response({'error': 'An account with this email address already exists.'}, status=status.HTTP_400_BAD_REQUEST)
    
    now = datetime.now(timezone.utc)
    hashed = hash_password(password)
    
    user_doc = {
        'email': email,
        'password_hash': hashed,
        'name': name,
        'phone': phone,
        'role': role,
        'avatar': data.get('avatar', f'https://api.dicebear.com/7.x/initials/svg?seed={name}'),
        'address': {
            'street': data.get('street', ''),
            'city': data.get('city', ''),
            'state': data.get('state', ''),
            'pincode': data.get('pincode', ''),
            'location_str': data.get('location', f"{data.get('city', '')}, {data.get('state', '')}".strip(', '))
        },
        'is_verified': True if role == 'consumer' else (True if data.get('is_verified') else False),
        'status': 'active',
        'created_at': now,
        'updated_at': now
    }
    
    res = db.users.insert_one(user_doc)
    user_id = res.inserted_id
    user_doc['_id'] = user_id
    
    # Create role specific profile
    if role == 'farmer':
        farmer_profile = {
            'user_id': user_id,
            'farm_name': data.get('farm_name', f"{name}'s Farm"),
            'farm_location': data.get('location', f"{data.get('city', '')}, {data.get('state', '')}".strip(', ')),
            'state': data.get('state', 'Maharashtra'),
            'farm_size_acres': float(data.get('farm_size_acres', 5.0)),
            'experience_years': int(data.get('experience_years', 3)),
            'farming_type': data.get('farming_type', 'Organic'),
            'certification_no': data.get('certification_no', 'ORG-IN-2026-9812'),
            'id_proof_url': data.get('id_proof_url', 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80'),
            'verification_status': 'approved' if data.get('is_verified') else 'pending',
            'verification_notes': 'Documents submitted during registration.',
            'bank_details': {
                'account_holder': name,
                'account_number': data.get('account_number', '912384729182'),
                'ifsc_code': data.get('ifsc_code', 'FARM0001234'),
                'bank_name': data.get('bank_name', 'AgriBank Direct')
            },
            'bio': data.get('bio', 'Dedicated to cultivating pure, chemical-free organic produce straight for your family.'),
            'rating': 4.9,
            'total_reviews': 0,
            'total_sales_count': 0,
            'total_revenue': 0.0,
            'created_at': now
        }
        db.farmer_profiles.insert_one(farmer_profile)
    elif role == 'consumer':
        consumer_profile = {
            'user_id': user_id,
            'buyer_type': data.get('buyer_type', 'Individual'),
            'business_name': data.get('business_name', ''),
            'delivery_addresses': [{
                'id': 'addr_default',
                'label': 'Home',
                'street': data.get('street', ''),
                'city': data.get('city', ''),
                'state': data.get('state', ''),
                'pincode': data.get('pincode', ''),
                'phone': phone
            }],
            'created_at': now
        }
        db.consumer_profiles.insert_one(consumer_profile)
        
    tokens = generate_tokens(user_doc)
    serialized_user = serialize_doc(user_doc)
    serialized_user.pop('password_hash', None)
    
    return Response({
        'message': 'Account registered successfully',
        'tokens': tokens,
        'user': serialized_user
    }, status=status.HTTP_201_CREATED)

@api_view(['POST'])
def login_view(request):
    db = get_db()
    data = request.data
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    
    if not email or not password:
        return Response({'error': 'Email and password are required.'}, status=status.HTTP_400_BAD_REQUEST)
    
    user = db.users.find_one({'email': email})
    if not user or not check_password(password, user.get('password_hash', '')):
        return Response({'error': 'Invalid email or password.'}, status=status.HTTP_401_UNAUTHORIZED)
    
    if user.get('status') == 'suspended':
        return Response({'error': 'This account has been suspended by administration.'}, status=status.HTTP_403_FORBIDDEN)
    
    tokens = generate_tokens(user)
    serialized_user = serialize_doc(user)
    serialized_user.pop('password_hash', None)
    
    # Attach profile if exists
    if user.get('role') == 'farmer':
        farmer_prof = db.farmer_profiles.find_one({'user_id': user['_id']})
        serialized_user['farmer_profile'] = serialize_doc(farmer_prof)
    elif user.get('role') == 'consumer':
        consumer_prof = db.consumer_profiles.find_one({'user_id': user['_id']})
        serialized_user['consumer_profile'] = serialize_doc(consumer_prof)
        
    return Response({
        'message': 'Login successful',
        'tokens': tokens,
        'user': serialized_user
    })

@api_view(['POST'])
def refresh_token_view(request):
    refresh_token = request.data.get('refresh')
    if not refresh_token:
        return Response({'error': 'Refresh token is required.'}, status=status.HTTP_400_BAD_REQUEST)
    
    payload = decode_token(refresh_token)
    if 'error' in payload or payload.get('token_type') != 'refresh':
        return Response({'error': 'Invalid or expired refresh token.'}, status=status.HTTP_401_UNAUTHORIZED)
    
    db = get_db()
    user = db.users.find_one({'_id': to_object_id(payload.get('user_id'))})
    if not user:
        return Response({'error': 'User not found.'}, status=status.HTTP_401_UNAUTHORIZED)
    
    new_tokens = generate_tokens(user)
    return Response({'tokens': new_tokens})

@api_view(['GET', 'PUT'])
@jwt_required
def profile_view(request):
    db = get_db()
    user_id = request.user['_id']
    
    if request.method == 'GET':
        user = db.users.find_one({'_id': user_id})
        serialized_user = serialize_doc(user)
        serialized_user.pop('password_hash', None)
        
        if user.get('role') == 'farmer':
            farmer_prof = db.farmer_profiles.find_one({'user_id': user_id})
            serialized_user['farmer_profile'] = serialize_doc(farmer_prof)
        elif user.get('role') == 'consumer':
            consumer_prof = db.consumer_profiles.find_one({'user_id': user_id})
            serialized_user['consumer_profile'] = serialize_doc(consumer_prof)
            
        return Response(serialized_user)
        
    elif request.method == 'PUT':
        data = request.data
        update_user = {
            'name': data.get('name', request.user.get('name')),
            'phone': data.get('phone', request.user.get('phone')),
            'avatar': data.get('avatar', request.user.get('avatar')),
            'address': {
                'street': data.get('street', request.user.get('address', {}).get('street', '')),
                'city': data.get('city', request.user.get('address', {}).get('city', '')),
                'state': data.get('state', request.user.get('address', {}).get('state', '')),
                'pincode': data.get('pincode', request.user.get('address', {}).get('pincode', ''))
            },
            'updated_at': datetime.now(timezone.utc)
        }
        db.users.update_one({'_id': user_id}, {'$set': update_user})
        
        if request.user.get('role') == 'farmer':
            update_farmer = {
                'farm_name': data.get('farm_name'),
                'farm_location': data.get('farm_location', data.get('city', '')),
                'farming_type': data.get('farming_type'),
                'bio': data.get('bio'),
                'certification_no': data.get('certification_no'),
                'id_proof_url': data.get('id_proof_url')
            }
            clean_farmer = {k: v for k, v in update_farmer.items() if v is not None}
            if clean_farmer:
                db.farmer_profiles.update_one({'user_id': user_id}, {'$set': clean_farmer})
                
        updated_user = db.users.find_one({'_id': user_id})
        res_data = serialize_doc(updated_user)
        res_data.pop('password_hash', None)
        if request.user.get('role') == 'farmer':
            res_data['farmer_profile'] = serialize_doc(db.farmer_profiles.find_one({'user_id': user_id}))
        return Response({'message': 'Profile updated successfully', 'user': res_data})
