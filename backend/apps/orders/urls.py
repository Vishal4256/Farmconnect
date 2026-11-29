from django.urls import path
from apps.orders.views import cart_views, cart_item_detail_view, orders_list_create_view, order_detail_status_view

urlpatterns = [
    path('cart/', cart_views, name='cart_list_create_clear'),
    path('cart/<str:pk>/', cart_item_detail_view, name='cart_item_detail'),
    path('orders/', orders_list_create_view, name='orders_list_create'),
    path('orders/<str:pk>/', order_detail_status_view, name='order_detail'),
    path('orders/<str:pk>/status/', order_detail_status_view, name='order_status_update'),
]
