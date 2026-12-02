from django.http import JsonResponse
from django.urls import path, include


def health_check(_request):
    """Lightweight health check endpoint for Render and uptime monitors."""
    return JsonResponse({'status': 'ok', 'service': 'FarmConnect API'})


urlpatterns = [
    path('', health_check, name='root_health_check'),
    path('api/health/', health_check, name='api_health_check'),
    path('api/auth/', include('apps.authentication.urls')),
    path('api/', include('apps.products.urls')),
    path('api/', include('apps.orders.urls')),
    path('api/farmer/', include('apps.farmers.urls')),
    path('api/consumer/', include('apps.consumers.urls')),
    path('api/admin/', include('apps.administration.urls')),
]
