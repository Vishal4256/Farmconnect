from django.urls import path
from apps.products.views import (
    products_list_create, 
    product_detail_view, 
    categories_list_view, 
    reviews_view,
    homepage_stats_view,
    featured_products_view,
    featured_reviews_view,
    price_comparison_view,
    newsletter_subscribe_view
)

urlpatterns = [
    # Homepage & Catalog Featured APIs
    path('homepage/stats/', homepage_stats_view, name='homepage_stats'),
    path('products/featured/', featured_products_view, name='featured_products'),
    path('reviews/featured/', featured_reviews_view, name='featured_reviews'),
    path('price-comparison/', price_comparison_view, name='price_comparison'),
    path('newsletter/subscribe/', newsletter_subscribe_view, name='newsletter_subscribe'),

    # General Product & Review APIs
    path('products/', products_list_create, name='products_list_create'),
    path('products/<str:pk>/', product_detail_view, name='product_detail'),
    path('products/<str:pk>/reviews/', reviews_view, name='product_reviews'),
    path('categories/', categories_list_view, name='categories_list'),
    path('reviews/', reviews_view, name='reviews_create'),
]
