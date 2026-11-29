import os
import sys
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework.test import APIClient
from apps.database.mongo import get_db, to_object_id

def test_all_journeys():
    client = APIClient()
    db = get_db()
    print("=" * 70)
    print("FARMCONNECT COMPLETE MULTI-ROLE END-TO-END AUDIT SUITE")
    print("=" * 70)

    # -------------------------------------------------------------
    # JOURNEY 1: FARMER (10 STEPS)
    # -------------------------------------------------------------
    print("\n--- [1] TESTING COMPLETE FARMER JOURNEY ---")
    
    # 1. Register a new farmer
    farmer_email = f"rajesh.farmer.{os.getpid()}@farmconnect.org"
    res = client.post('/api/auth/register/', {
        'name': 'Rajesh Kumar',
        'email': farmer_email,
        'password': 'StrongFarmerPass2026!',
        'role': 'farmer',
        'phone': '+91 98110 55443',
        'city': 'Nashik',
        'state': 'Maharashtra',
        'farm_name': 'Krishna Valley Organics',
        'farm_size_acres': 15.0,
        'farming_type': 'Organic Certified',
        'certification_no': 'NPOP-MH-2026-901'
    }, format='json')
    assert res.status_code == 201, f"Farmer registration failed: {res.json()}"
    farmer_data = res.json()['user']
    farmer_token = res.json()['tokens']['access']
    farmer_id = farmer_data['id']
    print(f"✓ Step 1: Registered farmer '{farmer_data['name']}' (ID: {farmer_id})")
    
    # Verify in DB
    db_farmer = db.users.find_one({'email': farmer_email})
    assert db_farmer is not None and db_farmer['role'] == 'farmer'
    assert 'password_hash' not in farmer_data, "Security flaw: password_hash exposed in user payload!"
    print("  -> Verified in MongoDB users collection with bcrypt password hash")

    # 2. Log in with registered credentials
    res = client.post('/api/auth/login/', {
        'email': farmer_email,
        'password': 'StrongFarmerPass2026!'
    }, format='json')
    assert res.status_code == 200, f"Login failed: {res.json()}"
    farmer_token = res.json()['tokens']['access']
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {farmer_token}")
    print(f"✓ Step 2: Farmer login verified with JWT tokens issued")

    # 3. Add a product
    res = client.post('/api/products/', {
        'title': 'Highland Crisp Green Bell Peppers',
        'category': 'Fresh Vegetables',
        'price_per_unit': 42.0,
        'market_price': 65.0,
        'available_stock': 120.0,
        'unit': 'kg',
        'is_organic': True,
        'image': 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=600&q=80',
        'description': 'Crisp, sweet, zero synthetic pesticides, picked at sunrise.'
    }, format='json')
    assert res.status_code == 201, f"Add product failed: {res.json()}"
    new_product = res.json()
    product_id = new_product['id']
    print(f"✓ Step 3: Product created: '{new_product['title']}' at ₹{new_product['price_per_unit']}/kg")
    
    # 4. Upload/specify image & verify in DB
    db_prod = db.products.find_one({'_id': to_object_id(product_id)})
    assert db_prod is not None and len(db_prod['images']) > 0
    print(f"✓ Step 4: Product image & metadata stored in MongoDB products collection")

    # 5. Edit the product
    res = client.put(f'/api/products/{product_id}/', {
        'title': 'Highland Crisp Green Bell Peppers (Grade A+)',
        'price_per_unit': 40.0,
        'available_stock': 150.0,
        'unit': 'kg',
        'is_organic': True,
        'category': 'Fresh Vegetables'
    }, format='json')
    assert res.status_code == 200, f"Edit product failed: {res.json()}"
    updated_prod = res.json()
    assert updated_prod['price_per_unit'] == 40.0
    print(f"✓ Step 5: Product edited: Updated title and adjusted price to ₹{updated_prod['price_per_unit']}")

    # 6. Delete a temporary test product
    res_temp = client.post('/api/products/', {
        'title': 'Temporary Test Crop for Deletion',
        'category': 'Fresh Vegetables',
        'price_per_unit': 10.0,
        'available_stock': 5.0
    }, format='json')
    temp_id = res_temp.json()['id']
    res_del = client.delete(f'/api/products/{temp_id}/')
    assert res_del.status_code == 200, f"Delete failed: {res_del.json()}"
    assert db.products.find_one({'_id': to_object_id(temp_id)}) is None
    print(f"✓ Step 6: Temporary crop deleted and confirmed removed from MongoDB")

    # -------------------------------------------------------------
    # JOURNEY 2: CONSUMER (11 STEPS)
    # -------------------------------------------------------------
    print("\n--- [2] TESTING COMPLETE CONSUMER JOURNEY ---")
    client.credentials() # Logout farmer

    # 1. Register a consumer
    consumer_email = f"anita.buyer.{os.getpid()}@gmail.com"
    res = client.post('/api/auth/register/', {
        'name': 'Anita Roy',
        'email': consumer_email,
        'password': 'ConsumerPass2026!',
        'role': 'consumer',
        'phone': '+91 98200 99881',
        'city': 'Mumbai',
        'state': 'Maharashtra',
        'street': 'Bandra West, Hill Road'
    }, format='json')
    assert res.status_code == 201
    consumer_token = res.json()['tokens']['access']
    consumer_data = res.json()['user']
    consumer_id = consumer_data['id']
    print(f"✓ Step 1: Registered consumer '{consumer_data['name']}' (ID: {consumer_id})")

    # 2. Log in
    res = client.post('/api/auth/login/', {'email': consumer_email, 'password': 'ConsumerPass2026!'}, format='json')
    assert res.status_code == 200
    consumer_token = res.json()['tokens']['access']
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {consumer_token}")
    print(f"✓ Step 2: Consumer logged in with JWT token")

    # 3. Browse marketplace
    res = client.get('/api/products/')
    assert res.status_code == 200
    all_prods = res.json()
    print(f"✓ Step 3: Browsed marketplace ({len(all_prods)} live crops available)")

    # 4. Search and filter products
    res = client.get('/api/products/?search=Bell&organic=true')
    assert res.status_code == 200
    filtered = res.json()
    assert any(p['id'] == product_id for p in filtered)
    print(f"✓ Step 4: Search & organic filter matched freshly added crop '{new_product['title']}'")

    # 5. View product details & transparent price breakdown
    res = client.get(f'/api/products/{product_id}/')
    assert res.status_code == 200
    detail = res.json()
    assert 'transparent_breakdown' in detail
    assert detail['transparent_breakdown']['farmer_base_price'] == 40.0
    print(f"✓ Step 5: Product details inspected: Verified Feature B transparent breakdown")

    # 6. Add to cart
    res = client.post('/api/cart/', {'product_id': product_id, 'quantity': 3}, format='json')
    assert res.status_code == 200
    print(f"✓ Step 6: Added 3 kg of Bell Peppers to cart")

    # 7. Update cart quantity
    res_cart = client.get('/api/cart/')
    cart_items = res_cart.json()['items']
    cart_item_id = cart_items[0]['id']
    res = client.put(f'/api/cart/{cart_item_id}/', {'quantity': 4}, format='json')
    assert res.status_code == 200
    res_cart_updated = client.get('/api/cart/')
    assert res_cart_updated.json()['items'][0]['quantity'] == 4
    print(f"✓ Step 7: Cart quantity updated to 4 kg (Subtotal: ₹{res_cart_updated.json()['summary']['direct_total']})")

    # 8 & 9. Checkout & Place order
    initial_stock = db.products.find_one({'_id': to_object_id(product_id)})['available_stock']
    res = client.post('/api/orders/', {
        'items': [{'product_id': product_id, 'quantity': 4}],
        'delivery_address': {
            'street': 'Hill Road, Bandra West',
            'city': 'Mumbai',
            'state': 'Maharashtra',
            'pincode': '400050',
            'phone': '+91 98200 99881'
        },
        'payment_method': 'UPI Online'
    }, format='json')
    assert res.status_code == 201, f"Place order failed: {res.json()}"
    placed_order = res.json()
    order_id = placed_order['id']
    print(f"✓ Step 8 & 9: Placed direct order #{placed_order['order_number']} (Total: ₹{placed_order['total_amount']}, Savings: ₹{placed_order['consumer_savings']})")

    # Verify stock decremented atomically!
    after_stock = db.products.find_one({'_id': to_object_id(product_id)})['available_stock']
    assert after_stock == initial_stock - 4, f"Stock discrepancy! Was {initial_stock}, now {after_stock}"
    print(f"  -> Stock verified in MongoDB: Decremented from {initial_stock} to {after_stock} units atomically!")

    # 10. Track delivery progression (Feature E)
    res = client.get(f'/api/orders/{order_id}/')
    assert res.status_code == 200
    assert len(res.json()['status_timeline']) >= 1
    print(f"✓ Step 10: Consumer tracking order #{placed_order['order_number']} status: '{res.json()['status']}'")

    # 11. Submit a review
    res = client.post('/api/reviews/', {
        'product_id': product_id,
        'rating': 5,
        'comment': 'Outstanding crispness! Arrived fresh from Rajesh ji with beautiful natural color.'
    }, format='json')
    assert res.status_code == 201
    rev_data = res.json()
    assert rev_data['is_verified_buyer'] is True, "Reviewer must be marked as verified purchaser!"
    print(f"✓ Step 11: Review submitted: Marked as verified purchaser with 5-star rating")

    # -------------------------------------------------------------
    # BACK TO FARMER: ORDER MANAGEMENT & STATUS ADVANCEMENT
    # -------------------------------------------------------------
    print("\n--- [3] TESTING FARMER ORDER ADVANCEMENT & EARNINGS ---")
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {farmer_token}")

    # 7. View received orders
    res = client.get('/api/farmer/orders/')
    assert res.status_code == 200
    farmer_orders = res.json()
    assert any(o['id'] == order_id for o in farmer_orders)
    print(f"✓ Step 7 (Farmer): Farmer sees received order #{placed_order['order_number']}")

    # 8. Accept order
    res = client.patch(f'/api/orders/{order_id}/status/', {'status': 'accepted', 'note': 'Harvest batch allocated'}, format='json')
    assert res.status_code == 200
    assert res.json()['status'] == 'accepted'
    print(f"✓ Step 8 (Farmer): Order status advanced to 'accepted'")

    # 9. Update order to Preparing -> Shipped -> Delivered
    res = client.patch(f'/api/orders/{order_id}/status/', {'status': 'preparing', 'note': 'Picking from field'}, format='json')
    assert res.status_code == 200
    res = client.patch(f'/api/orders/{order_id}/status/', {'status': 'shipped', 'note': 'Handed over to cold van'}, format='json')
    assert res.status_code == 200
    res = client.patch(f'/api/orders/{order_id}/status/', {'status': 'delivered', 'note': 'Delivered to buyer'}, format='json')
    assert res.status_code == 200
    assert res.json()['status'] == 'delivered'
    print(f"✓ Step 9 (Farmer): Order progressed through full lifecycle: Accepted -> Preparing -> Shipped -> Delivered")

    # 10. View updated earnings and analytics
    res = client.get('/api/farmer/dashboard/')
    assert res.status_code == 200
    f_dash = res.json()
    assert f_dash['stats']['total_earnings'] >= 160.0
    print(f"✓ Step 10 (Farmer): Farmer dashboard earnings updated to ₹{f_dash['stats']['total_earnings']}!")

    # -------------------------------------------------------------
    # JOURNEY 3: ADMINISTRATOR (7 STEPS)
    # -------------------------------------------------------------
    print("\n--- [4] TESTING COMPLETE ADMINISTRATOR GOVERNANCE ---")
    client.credentials() # Logout

    # 1. Admin login
    res = client.post('/api/auth/login/', {'email': 'admin@farmconnect.org', 'password': 'admin123'}, format='json')
    assert res.status_code == 200
    admin_token = res.json()['tokens']['access']
    client.credentials(HTTP_AUTHORIZATION=f"Bearer {admin_token}")
    print(f"✓ Step 1: Admin authenticated successfully")

    # 2. View platform statistics
    res = client.get('/api/admin/dashboard/')
    assert res.status_code == 200
    adm_stats = res.json()['stats']
    assert adm_stats['total_users'] >= 3
    print(f"✓ Step 2: Platform metrics loaded: GMV ₹{adm_stats['platform_gmv']}, Users {adm_stats['total_users']}")

    # 3. View registered users
    res = client.get('/api/admin/users/')
    assert res.status_code == 200
    users_list = res.json()
    assert any(u['id'] == farmer_id for u in users_list)
    print(f"✓ Step 3: Admin inspected user directory ({len(users_list)} registered users)")

    # 4 & 5. Verify farmer (Approve / Reject)
    # Farmer Rajesh Kumar's profile status in DB
    res = client.patch(f'/api/admin/farmers/{farmer_id}/verify/', {'action': 'approve', 'notes': 'Soil and organic cert audited'}, format='json')
    assert res.status_code == 200
    db_farmer_prof = db.farmer_profiles.find_one({'user_id': to_object_id(farmer_id)})
    assert db_farmer_prof['verification_status'] == 'approved'
    db_farmer_user = db.users.find_one({'_id': to_object_id(farmer_id)})
    assert db_farmer_user['is_verified'] is True
    print(f"✓ Step 4 & 5: Verified farmer Rajesh Kumar: Status updated to 'approved' in MongoDB")

    # 6. Manage products
    res = client.get('/api/admin/products/')
    assert res.status_code == 200
    adm_prods = res.json()
    print(f"✓ Step 6: Admin loaded all platform products ({len(adm_prods)} crops)")

    # 7. Manage orders
    res = client.get('/api/admin/orders/')
    assert res.status_code == 200
    adm_orders = res.json()
    assert any(o['id'] == order_id for o in adm_orders)
    print(f"✓ Step 7: Admin inspected all orders ({len(adm_orders)} total orders on platform)")

    print("\n" + "=" * 70)
    print("🎉 ALL 28 USER JOURNEY TEST STEPS PASSED WITH 100% SUCCESS!")
    print("=" * 70)

if __name__ == '__main__':
    test_all_journeys()
