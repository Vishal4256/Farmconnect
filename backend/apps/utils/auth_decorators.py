from functools import wraps
from rest_framework.response import Response
from rest_framework import status
from apps.utils.jwt_utils import decode_token
from apps.database.mongo import get_db, to_object_id

def jwt_required(f):
    @wraps(f)
    def decorated_function(request, *args, **kwargs):
        auth_header = request.headers.get('Authorization', '')
        if not auth_header or not auth_header.startswith('Bearer '):
            return Response({'error': 'Authentication token missing or invalid'}, status=status.HTTP_401_UNAUTHORIZED)
        
        token = auth_header.split(' ', 1)[1].strip()
        payload = decode_token(token)
        
        if 'error' in payload:
            return Response({'error': payload['error']}, status=status.HTTP_401_UNAUTHORIZED)
        
        if payload.get('token_type') != 'access':
            return Response({'error': 'Invalid token type. Access token required.'}, status=status.HTTP_401_UNAUTHORIZED)
        
        db = get_db()
        jti = payload.get('jti')
        if jti and db.revoked_tokens.find_one({'jti': jti}):
            return Response({'error': 'Session has been logged out or revoked.'}, status=status.HTTP_401_UNAUTHORIZED)
        
        user_id = payload.get('user_id')
        user = db.users.find_one({'_id': to_object_id(user_id)})
        
        if not user:
            return Response({'error': 'User associated with token not found'}, status=status.HTTP_401_UNAUTHORIZED)
        
        if user.get('status') == 'suspended':
            return Response({'error': 'This account has been suspended by administration.'}, status=status.HTTP_403_FORBIDDEN)
        
        request.user = user
        request.user_id = str(user['_id'])
        request.jwt_payload = payload
        return f(request, *args, **kwargs)
    return decorated_function

def role_required(allowed_roles):
    def decorator(f):
        @wraps(f)
        def decorated_function(request, *args, **kwargs):
            if not hasattr(request, 'user') or not request.user:
                return Response({'error': 'Authentication required'}, status=status.HTTP_401_UNAUTHORIZED)
            
            user_role = request.user.get('role', 'consumer')
            if user_role not in allowed_roles:
                return Response(
                    {'error': f"Forbidden. Access restricted to roles: {', '.join(allowed_roles)}"},
                    status=status.HTTP_403_FORBIDDEN
                )
            return f(request, *args, **kwargs)
        return decorated_function
    return decorator
