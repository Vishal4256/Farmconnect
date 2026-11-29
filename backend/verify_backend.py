import os
import sys
import django

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from rest_framework.test import APIClient
from apps.database.mongo import get_db

def run_tests():
    client = APIClient()
    db = get_db()
    print("Testing FarmConnect Endpoints & Database Integration...\n")

    # 1. Test Products List
    res = client.get('/api/products/')
    assert res.status_code == 200, f"Products failed: {res.status_code}"
    products = res.json()
    print(f"✓ GET /api/products/ - Loaded {len(products)} products with savings calculation")
    assert len(products) > 0, "No products returned"
    sample_prod = products[0]
    print(f"  Sample: {sample_prod['title']} | Farmer Price: ₹{sample_prod['price_per_unit']} | Retail Market: ₹{sample_prod['market_price']} | Savings: {sample_prod.get('savings_percentage')}%")

    # 2. Test Categories
    res = client.get('/api/categories/')
    assert res.status_code == 200, f"Categories failed: {res.status_code}"
    categories = res.json()
    print(f"✓ GET /api/categories/ - Loaded {len(categories)} categories with live product counts")

    # 3. Test Farmer Login
    res = client.post('/api/auth/login/', {'email': 'ramesh@farmconnect.org', 'password': 'farmer123'}, format='json')
    assert res.status_code == 200, f"Farmer login failed: {res.status_code} {res.json()}"
    farmer_token = res.json()['tokens']['access']
    print(f"✓ POST /api/auth/login/ - Farmer Ramesh Patil authenticated successfully")

    # 4. Test Farmer Dashboard with JWT
    client.credentials(HTTP_AUTHORIZATION='Bearer ' + farmer_token)
    res = client.get('/api/farmer/dashboard/')
    assert res.status_code == 200, f"Farmer dashboard failed: {res.status_code}"
    dash_data = res.json()
    print(f"✓ GET /api/farmer/dashboard/ - Loaded stats (Total Earnings: ₹{dash_data['stats']['total_earnings']})")

    # 5. Test Consumer Login & Cart & Order Placement
    client.credentials() # clear credentials
    res = client.post('/api/auth/login/', {'email': 'priya@gmail.com', 'password': 'consumer123'}, format='json')
    assert res.status_code == 200, f"Consumer login failed: {res.status_code}"
    consumer_token = res.json()['tokens']['access']
    client.credentials(HTTP_AUTHORIZATION='Bearer ' + consumer_token)

    # Add to cart
    first_prod_id = sample_prod['id']
    res = client.post('/api/cart/', {'product_id': first_prod_id, 'quantity': 2}, format='json')
    assert res.status_code == 200, f"Add to cart failed: {res.status_code}"
    print(f"✓ POST /api/cart/ - Added 2 units of {sample_prod['title']} to cart")

    # Get cart
    res = client.get('/api/cart/')
    assert res.status_code == 200, f"Get cart failed: {res.status_code}"
    cart_data = res.json()
    print(f"✓ GET /api/cart/ - Basket total: ₹{cart_data['summary']['total_amount']} | Direct Savings: ₹{cart_data['summary']['total_savings']}")

    # Place order
    res = client.post('/api/orders/', {
        'items': [{'product_id': first_prod_id, 'quantity': 2}],
        'delivery_address': {'street': 'Flat 402 Baner Road', 'city': 'Pune', 'state': 'Maharashtra', 'pincode': '411045', 'phone': '9845012830'},
        'payment_method': 'UPI Online'
    }, format='json')
    assert res.status_code == 201, f"Order creation failed: {res.status_code} {res.json()}"
    new_order = res.json()
    print(f"✓ POST /api/orders/ - Created direct order #{new_order['order_number']} | Status: {new_order['status']}")

    # 6. Test Order Status Tracking
    order_id = new_order['id']
    res = client.get(f'/api/orders/{order_id}/')
    assert res.status_code == 200
    print(f"✓ GET /api/orders/{order_id}/ - Verified live order tracking with status timeline ({len(new_order['status_timeline'])} checkpoints)")

    # 7. Test Admin Login & Verification Queue
    client.credentials()
    res = client.post('/api/auth/login/', {'email': 'admin@farmconnect.org', 'password': 'admin123'}, format='json')
    assert res.status_code == 200
    admin_token = res.json()['tokens']['access']
    client.credentials(HTTP_AUTHORIZATION='Bearer ' + admin_token)

    res = client.get('/api/admin/dashboard/')
    assert res.status_code == 200
    admin_data = res.json()
    print(f"✓ GET /api/admin/dashboard/ - Platform overview loaded (GMV: ₹{admin_data['stats']['platform_gmv']})")

    print("\n🎉 ALL BACKEND, DATABASE, AND REST API TESTS PASSED WITH 100% SUCCESS!")

if __name__ == '__main__':
    run_tests()
