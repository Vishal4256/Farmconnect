import getpass
import re
from datetime import datetime, timezone
from django.core.management.base import BaseCommand, CommandError
from apps.database.mongo import get_db, init_indexes
from apps.utils.jwt_utils import hash_password

EMAIL_REGEX = re.compile(r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$')


class Command(BaseCommand):
    help = 'Securely provision an administrator account in MongoDB (never exposed via public registration).'

    def add_arguments(self, parser):
        parser.add_argument('--email', type=str, help='Administrator email address')
        parser.add_argument('--name', type=str, help='Administrator full name')
        parser.add_argument('--phone', type=str, default='', help='Administrator phone number (optional)')
        parser.add_argument('--password', type=str, help='Administrator password (min 8 chars)')

    def handle(self, *args, **options):
        init_indexes()
        db = get_db()

        email = (options.get('email') or input('Admin email: ')).strip().lower()
        if not email or not EMAIL_REGEX.match(email):
            raise CommandError('A valid email address is required.')

        if db.users.find_one({'email': email}):
            raise CommandError(f'An account with email "{email}" already exists.')

        name = (options.get('name') or input('Full name: ')).strip()
        if not name or len(name) < 2:
            raise CommandError('Full name must be at least 2 characters.')

        phone = (options.get('phone') or '').strip()

        password = options.get('password')
        if not password:
            password = getpass.getpass('Password (min 8 chars): ')
            confirm = getpass.getpass('Confirm password: ')
            if password != confirm:
                raise CommandError('Passwords do not match.')

        if not password or len(password) < 8:
            raise CommandError('Administrator password must be at least 8 characters long.')

        now = datetime.now(timezone.utc)
        admin_doc = {
            'email': email,
            'password_hash': hash_password(password),
            'name': name,
            'phone': phone,
            'role': 'admin',
            'avatar': f'https://api.dicebear.com/7.x/initials/svg?seed={name}',
            'address': {
                'street': '',
                'city': '',
                'state': '',
                'pincode': '',
                'location_str': '',
            },
            'is_verified': True,
            'status': 'active',
            'created_at': now,
            'updated_at': now,
        }

        res = db.users.insert_one(admin_doc)
        self.stdout.write(
            self.style.SUCCESS(
                f'Administrator account provisioned successfully: {email} (ID: {res.inserted_id})'
            )
        )
