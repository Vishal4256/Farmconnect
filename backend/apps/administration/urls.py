from django.urls import path
from apps.administration.views import (
    admin_dashboard_view, 
    admin_users_list_view, 
    admin_verify_farmer_view, 
    admin_user_status_view,
    admin_all_orders_view,
    admin_products_manage_view
)

urlpatterns = [
    path('dashboard/', admin_dashboard_view, name='admin_dashboard'),
    path('users/', admin_users_list_view, name='admin_users'),
    path('farmers/<str:pk>/verify/', admin_verify_farmer_view, name='admin_verify_farmer'),
    path('users/<str:pk>/status/', admin_user_status_view, name='admin_user_status'),
    path('orders/', admin_all_orders_view, name='admin_orders'),
    path('products/', admin_products_manage_view, name='admin_products'),
    path('products/<str:pk>/', admin_products_manage_view, name='admin_product_delete'),
]
