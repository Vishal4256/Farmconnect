import os
from pathlib import Path
from datetime import datetime
from bson import ObjectId
from pymongo import MongoClient, ASCENDING, DESCENDING
from dotenv import load_dotenv

# Ensure environment variables are loaded from backend/.env
BASE_DIR = Path(__file__).resolve().parent.parent.parent
ENV_FILE = BASE_DIR / '.env'
if ENV_FILE.exists():
    load_dotenv(ENV_FILE)
else:
    load_dotenv()

# Read MongoDB configuration from environment variables
_IS_RENDER = os.getenv("RENDER", "").strip().lower() == "true"
_IS_DEBUG = os.getenv("DEBUG", "False").strip().lower() in ("true", "1", "yes", "on")

MONGODB_URI = os.getenv("MONGODB_URI") or os.getenv("MONGO_URI")
if not MONGODB_URI and _IS_DEBUG and not _IS_RENDER:
    MONGODB_URI = "mongodb://127.0.0.1:27017/"
MONGODB_DB_NAME = os.getenv("MONGODB_DB_NAME") or os.getenv("DB_NAME", "farmconnect_db")

_client = None
_db = None

def get_db():
    """Returns the singleton MongoDB database instance configured via MONGODB_URI and MONGODB_DB_NAME."""
    global _client, _db
    if _db is None:
        uri = os.getenv("MONGODB_URI") or os.getenv("MONGO_URI") or MONGODB_URI
        if not uri:
            raise RuntimeError(
                "MONGODB_URI environment variable is not set. "
                "Localhost MongoDB fallback is disabled in production."
            )
        if _IS_RENDER and ("127.0.0.1" in uri or "localhost" in uri):
            raise RuntimeError(
                "MONGODB_URI must point to a remote MongoDB cluster (e.g., MongoDB Atlas) "
                "when running on Render; localhost is not allowed in production."
            )
        _client = MongoClient(uri, serverSelectionTimeoutMS=5000)
        _db = _client[MONGODB_DB_NAME]
    return _db

def serialize_doc(doc):
    """Recursively converts MongoDB BSON objects (ObjectId, datetime) to JSON-serializable types."""
    if doc is None:
        return None
    if isinstance(doc, list):
        return [serialize_doc(item) for item in doc]
    if isinstance(doc, dict):
        res = {}
        for k, v in doc.items():
            if k == '_id':
                res['id'] = str(v)
                res['_id'] = str(v)
            elif isinstance(v, ObjectId):
                res[k] = str(v)
            elif isinstance(v, datetime):
                res[k] = v.isoformat()
            elif isinstance(v, (dict, list)):
                res[k] = serialize_doc(v)
            else:
                res[k] = v
        return res
    return doc

def serialize_docs(docs):
    return [serialize_doc(doc) for doc in docs]

def to_object_id(id_val):
    if not id_val:
        return None
    if isinstance(id_val, ObjectId):
        return id_val
    try:
        return ObjectId(str(id_val))
    except Exception:
        return None

def init_indexes():
    """Initializes MongoDB indexes according to specifications."""
    try:
        db = get_db()
        # users
        db.users.create_index([("email", ASCENDING)], unique=True)
        db.users.create_index([("role", ASCENDING)])
        
        # farmer_profiles
        db.farmer_profiles.create_index([("user_id", ASCENDING)], unique=True)
        db.farmer_profiles.create_index([("verification_status", ASCENDING)])
        
        # products
        db.products.create_index([("category", ASCENDING)])
        db.products.create_index([("farmer_id", ASCENDING)])
        db.products.create_index([("location", ASCENDING)])
        db.products.create_index([("title", ASCENDING)])
        db.products.create_index([("status", ASCENDING)])
        
        # orders
        db.orders.create_index([("consumer_id", ASCENDING)])
        db.orders.create_index([("farmer_id", ASCENDING)])
        db.orders.create_index([("order_number", ASCENDING)], unique=True)
        db.orders.create_index([("status", ASCENDING)])
        
        # cart_items
        db.cart_items.create_index([("user_id", ASCENDING), ("product_id", ASCENDING)], unique=True)
        
        # wishlists
        db.wishlists.create_index([("user_id", ASCENDING), ("product_id", ASCENDING)], unique=True)
        
        # reviews
        db.reviews.create_index([("product_id", ASCENDING)])
        db.reviews.create_index([("farmer_id", ASCENDING)])

        # revoked_tokens (JWT revocation / logout blacklist)
        db.revoked_tokens.create_index([("jti", ASCENDING)], unique=True)
        db.revoked_tokens.create_index([("expires_at", ASCENDING)], expireAfterSeconds=0)

        print(f"MongoDB indexes successfully verified on database: '{MONGODB_DB_NAME}'")
    except Exception as e:
        print(f"Warning during index initialization: {e}")
