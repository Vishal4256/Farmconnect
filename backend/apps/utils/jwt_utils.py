import os
import uuid
from pathlib import Path
from datetime import datetime, timedelta, timezone
import jwt
import bcrypt
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
ENV_FILE = BASE_DIR / '.env'
if ENV_FILE.exists():
    load_dotenv(ENV_FILE)
else:
    load_dotenv()

JWT_SECRET = os.getenv("JWT_SECRET", "farmconnect_super_secret_jwt_key_2026_secure")
JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_LIFETIME = timedelta(days=1)
ACCESS_TOKEN_REMEMBER_LIFETIME = timedelta(days=7)
REFRESH_TOKEN_LIFETIME = timedelta(days=7)
REFRESH_TOKEN_REMEMBER_LIFETIME = timedelta(days=30)

def hash_password(password: str) -> str:
    salt = bcrypt.gensalt(12)
    return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')

def check_password(password: str, hashed: str) -> bool:
    if not hashed or not password:
        return False
    try:
        return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))
    except Exception:
        return False

def generate_tokens(user_dict: dict, remember_me: bool = False) -> dict:
    now = datetime.now(timezone.utc)
    user_id = str(user_dict.get('_id') or user_dict.get('id'))
    access_ttl = ACCESS_TOKEN_REMEMBER_LIFETIME if remember_me else ACCESS_TOKEN_LIFETIME
    refresh_ttl = REFRESH_TOKEN_REMEMBER_LIFETIME if remember_me else REFRESH_TOKEN_LIFETIME
    
    access_payload = {
        'user_id': user_id,
        'email': user_dict.get('email'),
        'role': user_dict.get('role', 'consumer'),
        'name': user_dict.get('name', ''),
        'token_type': 'access',
        'jti': uuid.uuid4().hex,
        'exp': now + access_ttl,
        'iat': now
    }
    
    refresh_payload = {
        'user_id': user_id,
        'token_type': 'refresh',
        'jti': uuid.uuid4().hex,
        'remember_me': bool(remember_me),
        'exp': now + refresh_ttl,
        'iat': now
    }
    
    access_token = jwt.encode(access_payload, JWT_SECRET, algorithm=JWT_ALGORITHM)
    refresh_token = jwt.encode(refresh_payload, JWT_SECRET, algorithm=JWT_ALGORITHM)
    
    return {
        'access': access_token,
        'refresh': refresh_token
    }

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        return {'error': 'Token has expired'}
    except jwt.InvalidTokenError:
        return {'error': 'Invalid token'}
