from django.urls import path
from apps.authentication.views import register_view, login_view, refresh_token_view, profile_view

urlpatterns = [
    path('register/', register_view, name='auth_register'),
    path('login/', login_view, name='auth_login'),
    path('refresh/', refresh_token_view, name='auth_refresh'),
    path('profile/', profile_view, name='auth_profile'),
]
