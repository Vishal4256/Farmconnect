from django.urls import path
from apps.consumers.views import consumer_dashboard_view, wishlist_view

urlpatterns = [
    path('dashboard/', consumer_dashboard_view, name='consumer_dashboard'),
    path('wishlist/', wishlist_view, name='consumer_wishlist'),
    path('wishlist/<str:pk>/', wishlist_view, name='consumer_wishlist_delete'),
]
