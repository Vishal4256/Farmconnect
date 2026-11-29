import os
import sys
import uuid
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.core.management import call_command
from rest_framework.test import APIClient
from apps.database.mongo import get_db, init_indexes, to_object_id


def run_auth_security_tests():
    init_indexes()
    client = APIClient()
    db = get_db()
    tag = uuid.uuid4().hex[:8]
    created_emails = []

    print('=' * 70)
    print('FARMCONNECT AUTHENTICATION & SECURITY VERIFICATION SUITE')
    print('=' * 70)

    try:
        # 1. Public admin registration MUST be blocked
        admin_attempt_email = f'fake.admin.{tag}@example.com'
        res = client.post('/api/auth/register/', {
            'name': 'Fake Admin',
            'email': admin_attempt_email,
            'phone': '+91 90000 00001',
            'password': 'Password123',
            'confirm_password': 'Password123',
            'role': 'admin',
        }, format='json')
        assert res.status_code == 403, f'Expected 403 for public admin reg, got {res.status_code}: {res.json()}'
        assert db.users.find_one({'email': admin_attempt_email}) is None
        print('✓ 1. Public admin registration blocked (403 Forbidden)')

        # 2. Validation checks (bad email, mismatched passwords, missing farmer info)
        res = client.post('/api/auth/register/', {
            'name': 'Bad Email User',
            'email': 'not-an-email',
            'phone': '9876543210',
            'password': 'Password123',
            'confirm_password': 'Password123',
            'role': 'consumer',
        }, format='json')
        assert res.status_code == 400
        res = client.post('/api/auth/register/', {
            'name': 'Mismatch User',
            'email': f'mismatch.{tag}@example.com',
            'phone': '9876543210',
            'password': 'Password123',
            'confirm_password': 'DifferentPassword',
            'role': 'consumer',
        }, format='json')
        assert res.status_code == 400
        print('✓ 2. Registration validation enforces email format & password confirmation')

        # 3. New farmer registration (self-verification must NOT be trusted)
        farmer_email = f'farmer.{tag}@farmconnect.org'
        created_emails.append(farmer_email)
        res = client.post('/api/auth/register/', {
            'name': 'Vikram Deshmukh',
            'email': farmer_email,
            'phone': '+91 98230 11223',
            'password': 'FarmerPass2026!',
            'confirm_password': 'FarmerPass2026!',
            'role': 'farmer',
            'farm_name': 'Sahyadri Valley Farm',
            'farm_location': 'Satara, Maharashtra',
            'farming_type': 'Organic Certified',
            'farm_size_acres': 10.0,
            'is_verified': True,  # Attempt privilege/verification escalation
        }, format='json')
        assert res.status_code == 201, f'Farmer registration failed: {res.json()}'
        f_data = res.json()['user']
        assert f_data['role'] == 'farmer'
        assert f_data['is_verified'] is False, 'Farmer must not be auto-verified from client payload!'
        assert f_data['farmer_profile']['verification_status'] == 'pending'
        assert 'password_hash' not in f_data
        db_farmer = db.users.find_one({'email': farmer_email})
        assert db_farmer['password_hash'].startswith('$2b$') or db_farmer['password_hash'].startswith('$2a$')
        print('✓ 3. New farmer registered with bcrypt hash, pending verification, no password_hash leak')

        # 4. New consumer registration (with optional delivery address omitted)
        consumer_email = f'consumer.{tag}@gmail.com'
        created_emails.append(consumer_email)
        res = client.post('/api/auth/register/', {
            'name': 'Meera Nair',
            'email': consumer_email,
            'phone': '+91 98450 22334',
            'password': 'ConsumerPass2026!',
            'confirm_password': 'ConsumerPass2026!',
            'role': 'consumer',
        }, format='json')
        assert res.status_code == 201, f'Consumer registration failed: {res.json()}'
        c_data = res.json()['user']
        assert c_data['role'] == 'consumer'
        assert c_data['consumer_profile']['delivery_addresses'] == []
        assert 'password_hash' not in c_data
        print('✓ 4. New consumer registered with optional delivery address omitted')

        # 5. Duplicate email prevention
        res = client.post('/api/auth/register/', {
            'name': 'Duplicate Consumer',
            'email': consumer_email.upper(),
            'phone': '+91 98450 99999',
            'password': 'ConsumerPass2026!',
            'confirm_password': 'ConsumerPass2026!',
            'role': 'consumer',
        }, format='json')
        assert res.status_code == 400
        print('✓ 5. Duplicate email registration prevented (case-insensitive)')

        # 6. Login with incorrect password & nonexistent email
        res = client.post('/api/auth/login/', {'email': consumer_email, 'password': 'WrongPassword'}, format='json')
        assert res.status_code == 401
        res = client.post('/api/auth/login/', {'email': f'nobody.{tag}@example.com', 'password': 'AnyPassword'}, format='json')
        assert res.status_code == 401
        print('✓ 6. Incorrect password & nonexistent email rejected (401)')

        # 7. Login with correct credentials & /api/auth/me/ check
        res = client.post('/api/auth/login/', {'email': farmer_email, 'password': 'FarmerPass2026!'}, format='json')
        assert res.status_code == 200
        farmer_tokens = res.json()['tokens']
        assert res.json()['user']['role'] == 'farmer'

        res = client.post('/api/auth/login/', {'email': consumer_email, 'password': 'ConsumerPass2026!'}, format='json')
        assert res.status_code == 200
        consumer_tokens = res.json()['tokens']
        assert res.json()['user']['role'] == 'consumer'

        client.credentials(HTTP_AUTHORIZATION=f"Bearer {consumer_tokens['access']}")
        me_res = client.get('/api/auth/me/')
        assert me_res.status_code == 200
        assert me_res.json()['user']['role'] == 'consumer'
        assert 'password_hash' not in me_res.json()['user']
        print('✓ 7. Manual login & /api/auth/me/ verified for Farmer and Consumer')

        # 8. Refresh token cannot be used as access token
        client.credentials(HTTP_AUTHORIZATION=f"Bearer {consumer_tokens['refresh']}")
        res = client.get('/api/auth/me/')
        assert res.status_code == 401
        print('✓ 8. Refresh token rejected on protected API endpoints (401)')

        # 9. Role-based authorization checks
        # Consumer -> Farmer & Admin endpoints
        client.credentials(HTTP_AUTHORIZATION=f"Bearer {consumer_tokens['access']}")
        assert client.get('/api/farmer/dashboard/').status_code == 403
        assert client.get('/api/admin/dashboard/').status_code == 403
        cons_dash = client.get('/api/consumer/dashboard/')
        assert cons_dash.status_code == 200
        assert 'password_hash' not in cons_dash.json()['user_profile']

        # Farmer -> Consumer, Cart, Order Creation & Admin endpoints
        client.credentials(HTTP_AUTHORIZATION=f"Bearer {farmer_tokens['access']}")
        assert client.get('/api/consumer/dashboard/').status_code == 403
        assert client.get('/api/cart/').status_code == 403
        assert client.post('/api/orders/', {'items': []}, format='json').status_code == 403
        assert client.get('/api/admin/dashboard/').status_code == 403
        assert client.get('/api/farmer/dashboard/').status_code == 200

        # Unauthenticated -> Protected endpoints
        client.credentials()
        assert client.get('/api/auth/me/').status_code == 401
        assert client.get('/api/farmer/dashboard/').status_code == 401
        assert client.get('/api/consumer/dashboard/').status_code == 401
        assert client.get('/api/admin/dashboard/').status_code == 401
        print('✓ 9. Cross-role & unauthenticated access strictly enforced (401/403)')

        # 10. Secure admin provisioning via management command & admin login
        admin_email = f'sec.admin.{tag}@farmconnect.org'
        created_emails.append(admin_email)
        call_command('create_admin', email=admin_email, name='Security Admin', password='AdminStrongPass2026!')
        res = client.post('/api/auth/login/', {'email': admin_email, 'password': 'AdminStrongPass2026!'}, format='json')
        assert res.status_code == 200
        assert res.json()['user']['role'] == 'admin'
        admin_tokens = res.json()['tokens']
        client.credentials(HTTP_AUTHORIZATION=f"Bearer {admin_tokens['access']}")
        assert client.get('/api/admin/dashboard/').status_code == 200
        print('✓ 10. Admin provisioned via create_admin management command and authenticated')

        # 11. Suspended account login & active token rejection
        db.users.update_one({'email': consumer_email}, {'$set': {'status': 'suspended'}})
        client.credentials()
        assert client.post('/api/auth/login/', {'email': consumer_email, 'password': 'ConsumerPass2026!'}, format='json').status_code == 403
        client.credentials(HTTP_AUTHORIZATION=f"Bearer {consumer_tokens['access']}")
        assert client.get('/api/auth/me/').status_code == 403
        assert client.post('/api/auth/refresh/', {'refresh': consumer_tokens['refresh']}, format='json').status_code == 403
        db.users.update_one({'email': consumer_email}, {'$set': {'status': 'active'}})
        print('✓ 11. Suspended account rejected on login, API access, and token refresh (403)')

        # 12. Refresh token rotation & Logout session invalidation
        res = client.post('/api/auth/refresh/', {'refresh': farmer_tokens['refresh']}, format='json')
        assert res.status_code == 200
        rotated_tokens = res.json()['tokens']
        # Old refresh token should now be revoked
        assert client.post('/api/auth/refresh/', {'refresh': farmer_tokens['refresh']}, format='json').status_code == 401

        client.credentials(HTTP_AUTHORIZATION=f"Bearer {rotated_tokens['access']}")
        res = client.post('/api/auth/logout/', {'refresh': rotated_tokens['refresh']}, format='json')
        assert res.status_code == 200
        # Both access & refresh tokens must now fail
        assert client.get('/api/auth/me/').status_code == 401
        assert client.post('/api/auth/refresh/', {'refresh': rotated_tokens['refresh']}, format='json').status_code == 401
        print('✓ 12. Refresh rotation and logout token revocation verified')

        # 13. Existing registered accounts in MongoDB still authenticate normally
        client.credentials()
        for email, pwd, expected_role in [
            ('ramesh@farmconnect.org', 'farmer123', 'farmer'),
            ('priya@gmail.com', 'consumer123', 'consumer'),
            ('admin@farmconnect.org', 'admin123', 'admin'),
        ]:
            res = client.post('/api/auth/login/', {'email': email, 'password': pwd}, format='json')
            assert res.status_code == 200, f'Existing account {email} failed login: {res.json()}'
            assert res.json()['user']['role'] == expected_role
        print('✓ 13. Existing MongoDB user accounts preserved and able to log in manually')

        print('\n🎉 ALL 13 AUTHENTICATION & SECURITY SUITES PASSED!')
    finally:
        # Clean up test accounts created during this suite
        for em in created_emails:
            u = db.users.find_one({'email': em})
            if u:
                uid = u['_id']
                db.farmer_profiles.delete_many({'user_id': uid})
                db.consumer_profiles.delete_many({'user_id': uid})
                db.revoked_tokens.delete_many({'user_id': str(uid)})
                db.users.delete_one({'_id': uid})
        print('Cleaned up temporary test records from MongoDB.')


if __name__ == '__main__':
    run_auth_security_tests()
