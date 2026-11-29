import os
import sys
from datetime import datetime, timezone, timedelta
from pymongo import MongoClient

# Add backend directory to sys.path
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, BASE_DIR)

from apps.database.mongo import init_indexes, get_db
from apps.utils.jwt_utils import hash_password

def seed_database():
    db = get_db()
    print("Clearing previous collections...")
    db.users.delete_many({})
    db.farmer_profiles.delete_many({})
    db.consumer_profiles.delete_many({})
    db.products.delete_many({})
    db.categories.delete_many({})
    db.orders.delete_many({})
    db.cart_items.delete_many({})
    db.wishlists.delete_many({})
    db.reviews.delete_many({})
    db.transactions.delete_many({})
    db.notifications.delete_many({})

    init_indexes()
    now = datetime.now(timezone.utc)

    # 1. Categories
    categories = [
        {
            "name": "Fresh Vegetables",
            "slug": "vegetables",
            "icon": "Carrot",
            "image": "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80",
            "description": "Crisp greens, root vegetables, and fresh farm harvests picked daily."
        },
        {
            "name": "Farm Fresh Fruits",
            "slug": "fruits",
            "icon": "Apple",
            "image": "https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=600&q=80",
            "description": "Naturally tree-ripened, chemical-free seasonal and exotic fruits."
        },
        {
            "name": "Grains & Pulses",
            "slug": "grains",
            "icon": "Wheat",
            "image": "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=600&q=80",
            "description": "Unpolished indigenous grains, high-protein organic dals, and millets."
        },
        {
            "name": "Dairy & Farm Eggs",
            "slug": "dairy",
            "icon": "Milk",
            "image": "https://images.unsplash.com/photo-1527153857715-3908f2ae5e81?auto=format&fit=crop&w=600&q=80",
            "description": "A2 Gir cow milk, pure cultured bilona ghee, and free-range country eggs."
        },
        {
            "name": "Herbs & Spices",
            "slug": "spices",
            "icon": "Sparkles",
            "image": "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80",
            "description": "Aromatic handpicked spices and farm fresh medicinal culinary herbs."
        },
        {
            "name": "Organic Specials",
            "slug": "organic-specials",
            "icon": "Leaf",
            "image": "https://images.unsplash.com/photo-1506484381205-f7945653044d?auto=format&fit=crop&w=600&q=80",
            "description": "100% NPOP certified bio-dynamic farm produce and microgreens."
        }
    ]
    db.categories.insert_many(categories)
    print("Categories seeded.")

    # 2. Users & Profiles
    # Farmers
    farmer1_user = {
        "email": "ramesh@farmconnect.org",
        "password_hash": hash_password("farmer123"),
        "name": "Ramesh Patil",
        "phone": "+91 98230 45671",
        "role": "farmer",
        "avatar": "https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?auto=format&fit=crop&w=400&q=80",
        "address": {
            "street": "Plot 14, Ozar Agro Belt",
            "city": "Nashik",
            "state": "Maharashtra",
            "pincode": "422206",
            "location_str": "Nashik, Maharashtra"
        },
        "is_verified": True,
        "status": "active",
        "created_at": now - timedelta(days=90),
        "updated_at": now
    }
    f1_id = db.users.insert_one(farmer1_user).inserted_id

    db.farmer_profiles.insert_one({
        "user_id": f1_id,
        "farm_name": "Sahyadri Bio-Farms & Orchards",
        "farm_location": "Nashik, Maharashtra",
        "state": "Maharashtra",
        "farm_size_acres": 12.5,
        "experience_years": 14,
        "farming_type": "Organic Certified",
        "certification_no": "NPOP/MH/2024/78219",
        "id_proof_url": "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80",
        "verification_status": "approved",
        "verification_notes": "Soil test reports, NPOP certificate, and land 7/12 extract verified by platform admin.",
        "bank_details": {
            "account_holder": "Ramesh Patil",
            "account_number": "912384729182",
            "ifsc_code": "SBIN0001824",
            "bank_name": "State Bank of India"
        },
        "bio": "Third generation organic farmer specializing in vine-ripened tomatoes, sweet bell peppers, and table grapes without synthetic pesticides.",
        "rating": 4.9,
        "total_reviews": 84,
        "total_sales_count": 310,
        "total_revenue": 142850.0,
        "created_at": now - timedelta(days=90)
    })

    farmer2_user = {
        "email": "sunita@farmconnect.org",
        "password_hash": hash_password("farmer123"),
        "name": "Sunita Devi",
        "phone": "+91 97110 82941",
        "role": "farmer",
        "avatar": "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
        "address": {
            "street": "Green Valley Agro Farm, Nilgiris",
            "city": "Ooty",
            "state": "Tamil Nadu",
            "pincode": "643001",
            "location_str": "Nilgiris, Tamil Nadu"
        },
        "is_verified": True,
        "status": "active",
        "created_at": now - timedelta(days=60),
        "updated_at": now
    }
    f2_id = db.users.insert_one(farmer2_user).inserted_id

    db.farmer_profiles.insert_one({
        "user_id": f2_id,
        "farm_name": "Nilgiri Blue Mountain Herbs & Berries",
        "farm_location": "Nilgiris, Tamil Nadu",
        "state": "Tamil Nadu",
        "farm_size_acres": 8.0,
        "experience_years": 9,
        "farming_type": "Permaculture & Natural",
        "certification_no": "ORG-TN-2025-4102",
        "id_proof_url": "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80",
        "verification_status": "approved",
        "verification_notes": "Organic spices and berries certification verified.",
        "bank_details": {
            "account_holder": "Sunita Devi",
            "account_number": "481029481920",
            "ifsc_code": "HDFC0004921",
            "bank_name": "HDFC Bank"
        },
        "bio": "Highland permaculture farmer cultivating mountain strawberries, crisp English carrots, and freshly harvested turmeric with cold spring irrigation.",
        "rating": 4.8,
        "total_reviews": 46,
        "total_sales_count": 185,
        "total_revenue": 92400.0,
        "created_at": now - timedelta(days=60)
    })

    farmer3_user = {
        "email": "gurpreet@farmconnect.org",
        "password_hash": hash_password("farmer123"),
        "name": "Gurpreet Singh",
        "phone": "+91 98140 19283",
        "role": "farmer",
        "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
        "address": {
            "street": "Kisan Enclave, GT Road",
            "city": "Amritsar",
            "state": "Punjab",
            "pincode": "143001",
            "location_str": "Amritsar, Punjab"
        },
        "is_verified": False, # Demo verification request!
        "status": "active",
        "created_at": now - timedelta(days=5),
        "updated_at": now
    }
    f3_id = db.users.insert_one(farmer3_user).inserted_id

    db.farmer_profiles.insert_one({
        "user_id": f3_id,
        "farm_name": "Punjab Golden Grains & Basmati",
        "farm_location": "Amritsar, Punjab",
        "state": "Punjab",
        "farm_size_acres": 25.0,
        "experience_years": 18,
        "farming_type": "Zero Budget Natural Farming",
        "certification_no": "ZBNF-PB-2026-1049",
        "id_proof_url": "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80",
        "verification_status": "pending",
        "verification_notes": "Verification document uploaded. Pending administrative inspection.",
        "bank_details": {
            "account_holder": "Gurpreet Singh",
            "account_number": "602910394819",
            "ifsc_code": "PUNB0182900",
            "bank_name": "Punjab National Bank"
        },
        "bio": "Heritage Basmati paddy and traditional Sharbati wheat grown using indigenous dung-based bio-fertilizers.",
        "rating": 5.0,
        "total_reviews": 0,
        "total_sales_count": 0,
        "total_revenue": 0.0,
        "created_at": now - timedelta(days=5)
    })

    # Consumers
    consumer1_user = {
        "email": "priya@gmail.com",
        "password_hash": hash_password("consumer123"),
        "name": "Priya Sharma",
        "phone": "+91 98450 12830",
        "role": "consumer",
        "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
        "address": {
            "street": "Flat 402, Oakwood Residency, Baner Road",
            "city": "Pune",
            "state": "Maharashtra",
            "pincode": "411045",
            "location_str": "Pune, Maharashtra"
        },
        "is_verified": True,
        "status": "active",
        "created_at": now - timedelta(days=40),
        "updated_at": now
    }
    c1_id = db.users.insert_one(consumer1_user).inserted_id

    db.consumer_profiles.insert_one({
        "user_id": c1_id,
        "buyer_type": "Individual Household",
        "business_name": "",
        "delivery_addresses": [{
            "id": "addr_1",
            "label": "Home",
            "street": "Flat 402, Oakwood Residency, Baner Road",
            "city": "Pune",
            "state": "Maharashtra",
            "pincode": "411045",
            "phone": "+91 98450 12830"
        }],
        "created_at": now - timedelta(days=40)
    })

    consumer2_user = {
        "email": "greenbistro@restaurant.com",
        "password_hash": hash_password("consumer123"),
        "name": "Chef Vikram (Green Bistro)",
        "phone": "+91 98200 48291",
        "role": "consumer",
        "avatar": "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=400&q=80",
        "address": {
            "street": "18 Indiranagar 100ft Road",
            "city": "Bengaluru",
            "state": "Karnataka",
            "pincode": "560038",
            "location_str": "Bengaluru, Karnataka"
        },
        "is_verified": True,
        "status": "active",
        "created_at": now - timedelta(days=25),
        "updated_at": now
    }
    c2_id = db.users.insert_one(consumer2_user).inserted_id

    # Admin
    admin_user = {
        "email": "admin@farmconnect.org",
        "password_hash": hash_password("admin123"),
        "name": "FarmConnect Admin",
        "phone": "+91 80001 23456",
        "role": "admin",
        "avatar": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80",
        "address": {
            "street": "FarmConnect Headquarters, AgriTech Hub",
            "city": "Mumbai",
            "state": "Maharashtra",
            "pincode": "400051",
            "location_str": "Mumbai, Maharashtra"
        },
        "is_verified": True,
        "status": "active",
        "created_at": now - timedelta(days=120),
        "updated_at": now
    }
    admin_id = db.users.insert_one(admin_user).inserted_id
    print("Users seeded: Farmers, Consumers, and Admin.")

    # 3. Products with Middleman Comparison Data
    products_data = [
        {
            "farmer_id": f1_id,
            "farmer_name": "Ramesh Patil",
            "farmer_location": "Nashik, Maharashtra",
            "title": "Sun-Ripened Organic Desi Tomatoes",
            "description": "Handpicked fresh off the vines early morning. Rich in lycopene, deeply aromatic, naturally juicy without chemical growth accelerators.",
            "category": "Fresh Vegetables",
            "price_per_unit": 28.0,
            "unit": "kg",
            "market_price": 45.0, # Middleman retail price
            "platform_fee_percent": 3.0,
            "available_stock": 280.0,
            "minimum_order_quantity": 2.0,
            "harvest_date": (now - timedelta(days=1)).strftime('%Y-%m-%d'),
            "expiry_days": 8,
            "is_organic": True,
            "organic_certification": "NPOP India Certified",
            "images": [
                "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80",
                "https://images.unsplash.com/photo-1546470427-0d4db154ceb7?auto=format&fit=crop&w=800&q=80"
            ],
            "featured": True,
            "rating": 4.9,
            "review_count": 32,
            "sales_count": 140,
            "status": "active",
            "created_at": now - timedelta(days=10)
        },
        {
            "farmer_id": f1_id,
            "farmer_name": "Ramesh Patil",
            "farmer_location": "Nashik, Maharashtra",
            "title": "Crisp Farm Baby Spinach (Palak)",
            "description": "Tender young organic spinach leaves harvested with roots intact in fresh cold mist. Loaded with dietary iron and vital nutrients.",
            "category": "Fresh Vegetables",
            "price_per_unit": 20.0,
            "unit": "bunch",
            "market_price": 35.0,
            "platform_fee_percent": 3.0,
            "available_stock": 150.0,
            "minimum_order_quantity": 1.0,
            "harvest_date": now.strftime('%Y-%m-%d'),
            "expiry_days": 4,
            "is_organic": True,
            "organic_certification": "Pesticide-Free Eco-Certified",
            "images": [
                "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=800&q=80"
            ],
            "featured": True,
            "rating": 4.8,
            "review_count": 21,
            "sales_count": 95,
            "status": "active",
            "created_at": now - timedelta(days=8)
        },
        {
            "farmer_id": f2_id,
            "farmer_name": "Sunita Devi",
            "farmer_location": "Nilgiris, Tamil Nadu",
            "title": "Mountain Sweet Strawberries",
            "description": "Grown in high-altitude cool mist in Ooty. Sweet, fragrant, deep crimson berries picked within 24 hours of dispatch.",
            "category": "Farm Fresh Fruits",
            "price_per_unit": 110.0,
            "unit": "box (250g)",
            "market_price": 180.0,
            "platform_fee_percent": 3.0,
            "available_stock": 90.0,
            "minimum_order_quantity": 1.0,
            "harvest_date": (now - timedelta(days=1)).strftime('%Y-%m-%d'),
            "expiry_days": 5,
            "is_organic": True,
            "organic_certification": "Bio-Dynamic Permaculture",
            "images": [
                "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&q=80"
            ],
            "featured": True,
            "rating": 5.0,
            "review_count": 18,
            "sales_count": 68,
            "status": "active",
            "created_at": now - timedelta(days=6)
        },
        {
            "farmer_id": f1_id,
            "farmer_name": "Ramesh Patil",
            "farmer_location": "Nashik, Maharashtra",
            "title": "Nashik Red Sweet Onions",
            "description": "World-famous pungent, firm red onions dried naturally under sun-curing sheds. Excellent shelf-life and unmatched culinary punch.",
            "category": "Fresh Vegetables",
            "price_per_unit": 32.0,
            "unit": "kg",
            "market_price": 48.0,
            "platform_fee_percent": 3.0,
            "available_stock": 500.0,
            "minimum_order_quantity": 3.0,
            "harvest_date": (now - timedelta(days=14)).strftime('%Y-%m-%d'),
            "expiry_days": 45,
            "is_organic": False,
            "organic_certification": "Good Agricultural Practices (GAP)",
            "images": [
                "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80"
            ],
            "featured": False,
            "rating": 4.7,
            "review_count": 19,
            "sales_count": 120,
            "status": "active",
            "created_at": now - timedelta(days=12)
        },
        {
            "farmer_id": f2_id,
            "farmer_name": "Sunita Devi",
            "farmer_location": "Nilgiris, Tamil Nadu",
            "title": "Crunchy Hillside Orange Carrots",
            "description": "Sweet highland carrots grown in volcanic red soil. Tender, sweet enough to eat raw straight out of the crate.",
            "category": "Fresh Vegetables",
            "price_per_unit": 40.0,
            "unit": "kg",
            "market_price": 65.0,
            "platform_fee_percent": 3.0,
            "available_stock": 180.0,
            "minimum_order_quantity": 1.0,
            "harvest_date": (now - timedelta(days=2)).strftime('%Y-%m-%d'),
            "expiry_days": 12,
            "is_organic": True,
            "organic_certification": "NPOP India Certified",
            "images": [
                "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=800&q=80"
            ],
            "featured": True,
            "rating": 4.9,
            "review_count": 27,
            "sales_count": 82,
            "status": "active",
            "created_at": now - timedelta(days=10)
        },
        {
            "farmer_id": f1_id,
            "farmer_name": "Ramesh Patil",
            "farmer_location": "Nashik, Maharashtra",
            "title": "Fresh Farm Broccoli Florets",
            "description": "Thick emerald florets grown in controlled natural micro-climates. High crunch, rich in antioxidants and dietary fiber.",
            "category": "Fresh Vegetables",
            "price_per_unit": 55.0,
            "unit": "kg",
            "market_price": 95.0,
            "platform_fee_percent": 3.0,
            "available_stock": 110.0,
            "minimum_order_quantity": 1.0,
            "harvest_date": (now - timedelta(days=1)).strftime('%Y-%m-%d'),
            "expiry_days": 7,
            "is_organic": True,
            "organic_certification": "Certified Organic",
            "images": [
                "https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&w=800&q=80"
            ],
            "featured": False,
            "rating": 4.8,
            "review_count": 14,
            "sales_count": 55,
            "status": "active",
            "created_at": now - timedelta(days=7)
        },
        {
            "farmer_id": f2_id,
            "farmer_name": "Sunita Devi",
            "farmer_location": "Nilgiris, Tamil Nadu",
            "title": "Wild Forest Multi-Flora Honey",
            "description": "Unfiltered raw forest honey extracted cold from hives in Nilgiri biosphere. Never pasteurized or adulterated with sugar syrups.",
            "category": "Organic Specials",
            "price_per_unit": 290.0,
            "unit": "jar (500g)",
            "market_price": 450.0,
            "platform_fee_percent": 3.0,
            "available_stock": 65.0,
            "minimum_order_quantity": 1.0,
            "harvest_date": (now - timedelta(days=20)).strftime('%Y-%m-%d'),
            "expiry_days": 365,
            "is_organic": True,
            "organic_certification": "FSSAI & 100% Raw Certified",
            "images": [
                "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80"
            ],
            "featured": True,
            "rating": 5.0,
            "review_count": 39,
            "sales_count": 92,
            "status": "active",
            "created_at": now - timedelta(days=18)
        },
        {
            "farmer_id": f1_id,
            "farmer_name": "Ramesh Patil",
            "farmer_location": "Nashik, Maharashtra",
            "title": "A2 Cultured Vedic Gir Cow Ghee",
            "description": "Prepared by the traditional Bilona method from curd of free-grazing indigenous Gir cows. Golden aroma, grainy texture.",
            "category": "Dairy & Farm Eggs",
            "price_per_unit": 750.0,
            "unit": "jar (500ml)",
            "market_price": 1150.0,
            "platform_fee_percent": 3.0,
            "available_stock": 40.0,
            "minimum_order_quantity": 1.0,
            "harvest_date": (now - timedelta(days=5)).strftime('%Y-%m-%d'),
            "expiry_days": 180,
            "is_organic": True,
            "organic_certification": "Vedic Gaushala Certified",
            "images": [
                "https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=800&q=80"
            ],
            "featured": True,
            "rating": 5.0,
            "review_count": 42,
            "sales_count": 78,
            "status": "active",
            "created_at": now - timedelta(days=15)
        }
    ]

    p_ids = []
    for p in products_data:
        p_id = db.products.insert_one(p).inserted_id
        p_ids.append(p_id)
    print("Products seeded with middleman pricing comparisons.")

    # 4. Realistic Orders with Full Tracking Lifecycle
    # Order 1: Delivered
    delivered_order = {
        "order_number": "FC-2026-8192",
        "consumer_id": c1_id,
        "consumer_name": "Priya Sharma",
        "consumer_email": "priya@gmail.com",
        "consumer_phone": "+91 98450 12830",
        "farmer_id": f1_id,
        "farmer_name": "Ramesh Patil",
        "items": [
            {
                "product_id": str(p_ids[0]),
                "title": "Sun-Ripened Organic Desi Tomatoes",
                "image": "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80",
                "price_per_unit": 28.0,
                "unit": "kg",
                "quantity": 3.0,
                "subtotal": 84.0,
                "market_price": 45.0,
                "market_subtotal": 135.0,
                "savings": 51.0
            },
            {
                "product_id": str(p_ids[1]),
                "title": "Crisp Farm Baby Spinach (Palak)",
                "image": "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=800&q=80",
                "price_per_unit": 20.0,
                "unit": "bunch",
                "quantity": 2.0,
                "subtotal": 40.0,
                "market_price": 35.0,
                "market_subtotal": 70.0,
                "savings": 30.0
            }
        ],
        "item_total": 124.0,
        "traditional_market_total": 205.0,
        "consumer_savings": 81.0,
        "platform_fee": 3.72,
        "delivery_fee": 35.0,
        "total_amount": 162.72,
        "farmer_earnings": 124.0,
        "delivery_address": {
            "street": "Flat 402, Oakwood Residency, Baner Road",
            "city": "Pune",
            "state": "Maharashtra",
            "pincode": "411045",
            "phone": "+91 98450 12830"
        },
        "payment_method": "UPI Online",
        "payment_status": "paid",
        "status": "delivered",
        "status_timeline": [
            {
                "status": "placed",
                "title": "Order Placed",
                "timestamp": (now - timedelta(days=3, hours=10)).isoformat(),
                "note": "Direct order placed without broker commission."
            },
            {
                "status": "accepted",
                "title": "Accepted by Farmer",
                "timestamp": (now - timedelta(days=3, hours=8)).isoformat(),
                "note": "Ramesh Patil confirmed order and assigned harvest lot."
            },
            {
                "status": "preparing",
                "title": "Harvesting & Packing",
                "timestamp": (now - timedelta(days=2, hours=14)).isoformat(),
                "note": "Produce harvested fresh from farm fields and packed in ventilated eco-crates."
            },
            {
                "status": "shipped",
                "title": "Dispatched for Delivery",
                "timestamp": (now - timedelta(days=2, hours=4)).isoformat(),
                "note": "Temperature-controlled agri-van departed Nashik hub."
            },
            {
                "status": "delivered",
                "title": "Delivered to Customer",
                "timestamp": (now - timedelta(days=1, hours=2)).isoformat(),
                "note": "Package received safely by buyer. Verified fresh and crisp."
            }
        ],
        "tracking_number": "TRK-9810245",
        "delivery_estimate": "Delivered on time",
        "created_at": now - timedelta(days=3, hours=10),
        "updated_at": now - timedelta(days=1, hours=2)
    }
    db.orders.insert_one(delivered_order)

    # Order 2: Active / Shipped
    shipped_order = {
        "order_number": "FC-2026-9430",
        "consumer_id": c1_id,
        "consumer_name": "Priya Sharma",
        "consumer_email": "priya@gmail.com",
        "consumer_phone": "+91 98450 12830",
        "farmer_id": f2_id,
        "farmer_name": "Sunita Devi",
        "items": [
            {
                "product_id": str(p_ids[2]),
                "title": "Mountain Sweet Strawberries",
                "image": "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&q=80",
                "price_per_unit": 110.0,
                "unit": "box (250g)",
                "quantity": 2.0,
                "subtotal": 220.0,
                "market_price": 180.0,
                "market_subtotal": 360.0,
                "savings": 140.0
            },
            {
                "product_id": str(p_ids[6]),
                "title": "Wild Forest Multi-Flora Honey",
                "image": "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80",
                "price_per_unit": 290.0,
                "unit": "jar (500g)",
                "quantity": 1.0,
                "subtotal": 290.0,
                "market_price": 450.0,
                "market_subtotal": 450.0,
                "savings": 160.0
            }
        ],
        "item_total": 510.0,
        "traditional_market_total": 810.0,
        "consumer_savings": 300.0,
        "platform_fee": 15.30,
        "delivery_fee": 35.0,
        "total_amount": 560.30,
        "farmer_earnings": 510.0,
        "delivery_address": {
            "street": "Flat 402, Oakwood Residency, Baner Road",
            "city": "Pune",
            "state": "Maharashtra",
            "pincode": "411045",
            "phone": "+91 98450 12830"
        },
        "payment_method": "Card Online",
        "payment_status": "paid",
        "status": "shipped",
        "status_timeline": [
            {
                "status": "placed",
                "title": "Order Placed",
                "timestamp": (now - timedelta(hours=22)).isoformat(),
                "note": "Order verified."
            },
            {
                "status": "accepted",
                "title": "Accepted by Farmer",
                "timestamp": (now - timedelta(hours=19)).isoformat(),
                "note": "Sunita Devi accepted order for dispatch."
            },
            {
                "status": "preparing",
                "title": "Harvesting & Packing",
                "timestamp": (now - timedelta(hours=12)).isoformat(),
                "note": "Strawberries hand-graded and cushioned in cold boxes."
            },
            {
                "status": "shipped",
                "title": "Dispatched for Delivery",
                "timestamp": (now - timedelta(hours=4)).isoformat(),
                "note": "In transit to Pune delivery hub via express logistics."
            }
        ],
        "tracking_number": "TRK-4920194",
        "delivery_estimate": "Expected Today by 5:00 PM",
        "created_at": now - timedelta(hours=22),
        "updated_at": now - timedelta(hours=4)
    }
    db.orders.insert_one(shipped_order)

    # 5. Reviews
    reviews_data = [
        {
            "product_id": p_ids[0],
            "farmer_id": f1_id,
            "consumer_id": c1_id,
            "consumer_name": "Priya Sharma",
            "consumer_avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
            "rating": 5,
            "comment": "Incredible fresh flavor! You can taste the genuine sun-ripened sweetness, nothing like the cold-stored bland tomatoes from supermarkets. Ramesh ji also packed them with care.",
            "created_at": now - timedelta(days=1)
        },
        {
            "product_id": p_ids[2],
            "farmer_id": f2_id,
            "consumer_id": c2_id,
            "consumer_name": "Chef Vikram",
            "consumer_avatar": "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=400&q=80",
            "rating": 5,
            "comment": "We use these in our restaurant desserts. Fantastic aroma, zero spoilage, and direct farmer pricing saves us over 35% compared to the local wholesale middleman.",
            "created_at": now - timedelta(days=2)
        }
    ]
    db.reviews.insert_many(reviews_data)

    print("Sample database seeding completed successfully!")

if __name__ == '__main__':
    seed_database()
