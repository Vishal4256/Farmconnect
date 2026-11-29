from django.urls import path, include

urlpatterns = [
    path('api/auth/', include('apps.authentication.urls')),
    path('api/', include('apps.products.urls')),
    path('api/', include('apps.orders.urls')),
    path('api/farmer/', include('apps.farmers.urls')),
    path('api/consumer/', include('apps.consumers.urls')),
    path('api/admin/', include('apps.administration.urls')),
]
