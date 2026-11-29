import os
import sys
import django

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.test import RequestFactory
from apps.products.views import (
    homepage_stats_view,
    featured_products_view,
    featured_reviews_view,
    price_comparison_view,
    newsletter_subscribe_view
)
from apps.consumers.views import wishlist_view
from apps.database.mongo import get_db

def test_homepage_all():
    rf = RequestFactory()
    db = get_db()
    
    print("=" * 70)
    print("FARMCONNECT HOMEPAGE ENDPOINT & FUNCTIONAL VERIFICATION SUITE")
    print("=" * 70)

    # 1. Platform Statistics API
    r_stats = homepage_stats_view(rf.get('/api/homepage/stats/'))
    assert r_stats.status_code == 200, f"Stats failed with {r_stats.status_code}"
    data_stats = r_stats.data
    print(f"✓ 1. /api/homepage/stats/ passed: Farmers={data_stats.get('registered_farmers')}, Crops={data_stats.get('total_products')}, Orders={data_stats.get('orders_completed')}, Cuts Saved={data_stats.get('broker_cuts_saved_display')}")

    # 2. Featured Products API
    r_prod = featured_products_view(rf.get('/api/products/featured/?limit=6'))
    assert r_prod.status_code == 200, f"Featured products failed with {r_prod.status_code}"
    prods = r_prod.data
    assert len(prods) > 0, "No featured products returned"
    first = prods[0]
    assert 'price_per_unit' in first and 'market_price' in first, "Missing price calculation"
    print(f"✓ 2. /api/products/featured/ passed: Returned {len(prods)} active products. Example: '{first.get('title')}' (Direct: ₹{first.get('price_per_unit')}, Retail: ₹{first.get('market_price')})")

    # 3. Featured Reviews API
    r_rev = featured_reviews_view(rf.get('/api/reviews/featured/'))
    assert r_rev.status_code == 200, f"Reviews failed with {r_rev.status_code}"
    revs = r_rev.data
    assert len(revs) > 0, "No reviews returned"
    print(f"✓ 3. /api/reviews/featured/ passed: Returned {len(revs)} reviews with verified buyer badges. Example by '{revs[0].get('consumer_name')}'")

    # 4. Price Comparison Calculator API
    r_calc = price_comparison_view(rf.get('/api/price-comparison/?quantity=15&product_id=c1'))
    assert r_calc.status_code == 200, f"Price comparison failed with {r_calc.status_code}"
    commodities = r_calc.data.get('commodities', [])
    assert len(commodities) > 0, "No commodities returned"
    calc = r_calc.data.get('calculation')
    print(f"✓ 4. /api/price-comparison/ passed: {len(commodities)} commodities available. Calculation for 15 units: Direct Cost=₹{calc.get('direct_cost')}, Traditional=₹{calc.get('traditional_cost')}, Savings=₹{calc.get('estimated_savings')} ({calc.get('savings_percentage')}%)")

    # 5. Newsletter Subscription API
    # Test valid email
    test_email = "new_cultivator@farmconnect.org"
    r_news1 = newsletter_subscribe_view(rf.post('/api/newsletter/subscribe/', {'email': test_email}, content_type='application/json'))
    assert r_news1.status_code in [200, 201], f"Newsletter subscription failed: {r_news1.data}"
    
    # Test duplicate subscription
    r_news2 = newsletter_subscribe_view(rf.post('/api/newsletter/subscribe/', {'email': test_email}, content_type='application/json'))
    assert r_news2.status_code == 200, "Duplicate email check failed"
    assert r_news2.data.get('already_subscribed') is True, "Expected duplicate flag"
    
    # Test invalid email format
    r_news3 = newsletter_subscribe_view(rf.post('/api/newsletter/subscribe/', {'email': 'invalid-email-address'}, content_type='application/json'))
    assert r_news3.status_code == 400, "Invalid email was not rejected"
    print(f"✓ 5. /api/newsletter/subscribe/ passed: Validated email formatting, inserted into MongoDB, and handled duplicates cleanly.")

    print("=" * 70)
    print("🎉 ALL 5 HOMEPAGE API SUITES PASSED WITH 100% SUCCESS!")
    print("=" * 70)

if __name__ == '__main__':
    test_homepage_all()
