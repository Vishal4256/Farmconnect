from django.urls import path
from apps.authentication.views import (
    register_view,
    login_view,
    refresh_token_view,
    logout_view,
    me_view,
    profile_view,
)

urlpatterns = [
    path('register/', register_view, name='auth_register'),
    path('login/', login_view, name='auth_login'),
    path('refresh/', refresh_token_view, name='auth_refresh'),
    path('logout/', logout_view, name='auth_logout'),
    path('me/', me_view, name='auth_me'),
    path('profile/', profile_view, name='auth_profile'),
]
