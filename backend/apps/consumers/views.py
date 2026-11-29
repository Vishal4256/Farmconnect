from datetime import datetime, timezone
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from apps.database.mongo import get_db, serialize_doc, serialize_docs, to_object_id
from apps.utils.auth_decorators import jwt_required, role_required

@api_view(['GET'])
@jwt_required
@role_required(['consumer'])
def consumer_dashboard_view(request):
    db = get_db()
    user_id = request.user['_id']
    
    orders = list(db.orders.find({'consumer_id': user_id}).sort('created_at', -1))
    total_orders = len(orders)
    total_spent = sum(float(o.get('total_amount', 0)) for o in orders if o.get('status') != 'cancelled')
    total_savings = sum(float(o.get('consumer_savings', 0)) for o in orders if o.get('status') != 'cancelled')
    
    # Active orders currently on the way
    active_orders = [o for o in orders if o.get('status') in ['placed', 'accepted', 'preparing', 'shipped']]
    
    # Wishlist count
    wishlist_count = db.wishlists.count_documents({'user_id': user_id})

    safe_user = serialize_doc(request.user)
    safe_user.pop('password_hash', None)
    
    return Response({
        'stats': {
            'total_orders': total_orders,
            'active_orders': len(active_orders),
            'total_spent': round(total_spent, 2),
            'total_middleman_savings': round(total_savings, 2),
            'wishlist_count': wishlist_count
        },
        'active_orders': serialize_docs(active_orders),
        'recent_orders': serialize_docs(orders[:5]),
        'user_profile': safe_user
    })

@api_view(['GET', 'POST', 'DELETE'])
@jwt_required
@role_required(['consumer'])
def wishlist_view(request, pk=None):
    db = get_db()
    user_id = request.user['_id']
    
    if request.method == 'GET':
        items = list(db.wishlists.find({'user_id': user_id}))
        result = []
        for it in items:
            prod = db.products.find_one({'_id': it['product_id']})
            if prod:
                d = serialize_doc(it)
                d['product'] = serialize_doc(prod)
                result.append(d)
        return Response(result)
        
    elif request.method == 'POST':
        product_id = to_object_id(request.data.get('product_id'))
        if not product_id:
            return Response({'error': 'Product ID is required'}, status=status.HTTP_400_BAD_REQUEST)
            
        existing = db.wishlists.find_one({'user_id': user_id, 'product_id': product_id})
        if existing:
            db.wishlists.delete_one({'_id': existing['_id']})
            return Response({'message': 'Removed from wishlist', 'in_wishlist': False})
        else:
            db.wishlists.insert_one({
                'user_id': user_id,
                'product_id': product_id,
                'created_at': datetime.now(timezone.utc)
            })
            return Response({'message': 'Added to wishlist', 'in_wishlist': True})
            
    elif request.method == 'DELETE':
        obj_id = to_object_id(pk)
        db.wishlists.delete_one({'_id': obj_id, 'user_id': user_id})
        return Response({'message': 'Removed from wishlist'})
