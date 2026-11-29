import os
import sys
from pathlib import Path
from dotenv import load_dotenv

# Set sys.path
BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))

# Verify .env exists and loads
ENV_PATH = BASE_DIR / '.env'
print(f"1. Checking .env file at: {ENV_PATH}")
assert ENV_PATH.exists(), f"ERROR: .env file does not exist at {ENV_PATH}"
print("   ✓ .env file exists")

load_dotenv(ENV_PATH)

# Check environment variables
uri = os.getenv("MONGODB_URI")
db_name = os.getenv("MONGODB_DB_NAME")
print(f"2. Checking environment variables:")
print(f"   MONGODB_URI: {uri}")
print(f"   MONGODB_DB_NAME: {db_name}")
assert uri, "ERROR: MONGODB_URI is not set in environment!"
assert db_name, "ERROR: MONGODB_DB_NAME is not set in environment!"
print("   ✓ Environment variables verified")

# Import mongo module
from apps.database.mongo import get_db, MONGODB_URI, MONGODB_DB_NAME

print(f"3. Verifying mongo.py module configuration:")
print(f"   mongo.py MONGODB_URI: {MONGODB_URI}")
print(f"   mongo.py MONGODB_DB_NAME: {MONGODB_DB_NAME}")
assert MONGODB_URI == uri
assert MONGODB_DB_NAME == db_name
print("   ✓ mongo.py accurately configured from .env")

# Connect to database without altering any data
print(f"4. Testing PyMongo connection to {uri} ...")
db = get_db()
ping_result = db.command('ping')
print(f"   ✓ MongoDB ping successful: {ping_result}")

# Read existing collections safely (Read-only)
collections = db.list_collection_names()
print(f"5. Existing collections in '{MONGODB_DB_NAME}':")
for col_name in sorted(collections):
    count = db[col_name].count_documents({})
    print(f"   - {col_name}: {count} documents")

assert len(collections) > 0, "Warning: No collections found in database"
print("\n✓ SUCCESS: MongoDB connection tested and verified via .env configuration without modifying any data!")
