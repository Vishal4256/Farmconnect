from django.urls import path
from apps.farmers.views import farmer_dashboard_view, farmer_analytics_view, farmer_orders_view, farmer_products_view

urlpatterns = [
    path('dashboard/', farmer_dashboard_view, name='farmer_dashboard'),
    path('analytics/', farmer_analytics_view, name='farmer_analytics'),
    path('orders/', farmer_orders_view, name='farmer_orders'),
    path('products/', farmer_products_view, name='farmer_products'),
]
