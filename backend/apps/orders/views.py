import random
from datetime import datetime, timezone
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from apps.database.mongo import get_db, serialize_doc, serialize_docs, to_object_id
from apps.utils.auth_decorators import jwt_required, role_required

# --- CART ENDPOINTS ---

@api_view(['GET', 'POST', 'DELETE'])
@jwt_required
@role_required(['consumer'])
def cart_views(request):
    db = get_db()
    user_id = request.user['_id']
    
    if request.method == 'GET':
        items = list(db.cart_items.find({'user_id': user_id}))
        populated_items = []
        direct_total = 0.0
        traditional_total = 0.0
        
        for item in items:
            prod = db.products.find_one({'_id': item['product_id']})
            if prod:
                qty = max(1, int(item.get('quantity', 1)))
                unit_price = float(prod.get('price_per_unit', 0))
                mkt_price = float(prod.get('market_price', round(unit_price * 1.38, 2)))
                subtotal = round(unit_price * qty, 2)
                mkt_subtotal = round(mkt_price * qty, 2)
                
                direct_total += subtotal
                traditional_total += mkt_subtotal
                
                item_data = serialize_doc(item)
                item_data['product'] = serialize_doc(prod)
                item_data['subtotal'] = subtotal
                item_data['market_subtotal'] = mkt_subtotal
                item_data['savings'] = round(mkt_subtotal - subtotal, 2)
                populated_items.append(item_data)
                
        platform_fee = round(direct_total * 0.03, 2) if direct_total > 0 else 0
        delivery_fee = 35.0 if direct_total > 0 else 0
        total_amount = round(direct_total + platform_fee + delivery_fee, 2)
        total_savings = round(max(0, traditional_total - direct_total), 2)
        
        return Response({
            'items': populated_items,
            'summary': {
                'item_count': sum(i.get('quantity', 1) for i in items),
                'direct_total': round(direct_total, 2),
                'traditional_total': round(traditional_total, 2),
                'platform_fee': platform_fee,
                'delivery_fee': delivery_fee,
                'total_amount': total_amount,
                'total_savings': total_savings,
                'savings_percent': round((total_savings / traditional_total * 100), 1) if traditional_total > 0 else 0
            }
        })
        
    elif request.method == 'POST':
        data = request.data
        product_id = to_object_id(data.get('product_id'))
        try:
            quantity = int(data.get('quantity', 1))
        except (ValueError, TypeError):
            return Response({'error': 'Quantity must be a valid integer'}, status=status.HTTP_400_BAD_REQUEST)
            
        if quantity <= 0:
            return Response({'error': 'Quantity must be at least 1'}, status=status.HTTP_400_BAD_REQUEST)
        
        if not product_id:
            return Response({'error': 'Product ID is required'}, status=status.HTTP_400_BAD_REQUEST)
            
        product = db.products.find_one({'_id': product_id})
        if not product:
            return Response({'error': 'Product does not exist'}, status=status.HTTP_404_NOT_FOUND)
            
        available = float(product.get('available_stock', 0))
        if available <= 0:
            return Response({'error': 'This harvest is currently out of stock.'}, status=status.HTTP_400_BAD_REQUEST)
            
        existing = db.cart_items.find_one({'user_id': user_id, 'product_id': product_id})
        now = datetime.now(timezone.utc)
        
        if existing:
            new_qty = existing.get('quantity', 1) + quantity
            if new_qty > available:
                new_qty = int(available)
            db.cart_items.update_one({'_id': existing['_id']}, {'$set': {'quantity': new_qty, 'updated_at': now}})
        else:
            if quantity > available:
                quantity = int(available)
            db.cart_items.insert_one({
                'user_id': user_id,
                'product_id': product_id,
                'quantity': quantity,
                'added_at': now
            })
            
        return Response({'message': 'Product added to cart'})
        
    elif request.method == 'DELETE':
        db.cart_items.delete_many({'user_id': user_id})
        return Response({'message': 'Cart cleared successfully'})

@api_view(['PUT', 'DELETE'])
@jwt_required
@role_required(['consumer'])
def cart_item_detail_view(request, pk):
    db = get_db()
    obj_id = to_object_id(pk)
    user_id = request.user['_id']
    
    if request.method == 'PUT':
        try:
            qty = int(request.data.get('quantity', 1))
        except (ValueError, TypeError):
            return Response({'error': 'Invalid quantity'}, status=status.HTTP_400_BAD_REQUEST)
            
        if qty <= 0:
            db.cart_items.delete_one({'_id': obj_id, 'user_id': user_id})
            return Response({'message': 'Item removed from cart'})
            
        cart_item = db.cart_items.find_one({'_id': obj_id, 'user_id': user_id})
        if cart_item:
            prod = db.products.find_one({'_id': cart_item['product_id']})
            available = float(prod.get('available_stock', 999)) if prod else 999
            if qty > available:
                qty = int(available)
                
        db.cart_items.update_one({'_id': obj_id, 'user_id': user_id}, {'$set': {'quantity': qty}})
        return Response({'message': 'Cart updated'})
        
    elif request.method == 'DELETE':
        db.cart_items.delete_one({'_id': obj_id, 'user_id': user_id})
        return Response({'message': 'Item removed from cart'})

# --- ORDERS ENDPOINTS ---

@api_view(['GET', 'POST'])
@jwt_required
def orders_list_create_view(request):
    db = get_db()
    user = request.user
    role = user.get('role', 'consumer')
    
    if request.method == 'GET':
        query = {}
        if role == 'consumer':
            query['consumer_id'] = user['_id']
        elif role == 'farmer':
            query['farmer_id'] = user['_id']
            
        status_param = request.GET.get('status')
        if status_param and status_param != 'All':
            query['status'] = status_param
            
        orders = list(db.orders.find(query).sort('created_at', -1).limit(100))
        return Response(serialize_docs(orders))
        
    elif request.method == 'POST':
        if role != 'consumer':
            return Response(
                {'error': 'Only consumer accounts can place orders.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        data = request.data
        items_payload = data.get('items', [])
        
        # If no items explicitly supplied, take from user's cart
        if not items_payload:
            cart_items = list(db.cart_items.find({'user_id': user['_id']}))
            if not cart_items:
                return Response({'error': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)
            items_payload = []
            for ci in cart_items:
                items_payload.append({
                    'product_id': str(ci['product_id']),
                    'quantity': ci.get('quantity', 1)
                })
                
        if not items_payload:
            return Response({'error': 'No items to order'}, status=status.HTTP_400_BAD_REQUEST)
            
        now = datetime.now(timezone.utc)
        order_items = []
        direct_subtotal = 0.0
        traditional_market_subtotal = 0.0
        farmer_id = None
        farmer_name = "Local Farmer"
        
        # Phase 1: Pre-validation of all items & stock
        validated_items = []
        for it in items_payload:
            prod_id = to_object_id(it.get('product_id'))
            try:
                qty = float(it.get('quantity', 1))
            except (ValueError, TypeError):
                qty = 1.0
                
            if qty <= 0:
                return Response({'error': 'Order quantities must be greater than zero'}, status=status.HTTP_400_BAD_REQUEST)
                
            prod = db.products.find_one({'_id': prod_id})
            if not prod:
                return Response({'error': f"Product {it.get('product_id')} no longer exists"}, status=status.HTTP_404_NOT_FOUND)
                
            if prod.get('status') != 'active' or float(prod.get('available_stock', 0)) < qty:
                return Response({
                    'error': f"Insufficient stock for '{prod.get('title')}'. Only {prod.get('available_stock', 0)} {prod.get('unit', 'units')} left."
                }, status=status.HTTP_400_BAD_REQUEST)
                
            validated_items.append((prod_id, prod, qty))
            
        # Phase 2: Atomic Stock Decrement with Rollback Protection
        decremented_items = []
        for prod_id, prod, qty in validated_items:
            update_res = db.products.update_one(
                {'_id': prod_id, 'available_stock': {'$gte': qty}},
                {'$inc': {'available_stock': -qty, 'sales_count': int(qty)}}
            )
            
            if update_res.modified_count == 0:
                # Race condition: Another user just bought this product!
                # Rollback previously decremented items
                for prev_id, _, prev_qty in decremented_items:
                    db.products.update_one(
                        {'_id': prev_id},
                        {'$inc': {'available_stock': prev_qty, 'sales_count': -int(prev_qty)}}
                    )
                return Response({
                    'error': f"Race condition: stock for '{prod.get('title')}' was just taken by another buyer. Please adjust quantity."
                }, status=status.HTTP_409_CONFLICT)
                
            decremented_items.append((prod_id, prod, qty))
            
            unit_price = float(prod.get('price_per_unit', 0))
            mkt_price = float(prod.get('market_price', round(unit_price * 1.38, 2)))
            sub = round(unit_price * qty, 2)
            mkt_sub = round(mkt_price * qty, 2)
            
            direct_subtotal += sub
            traditional_market_subtotal += mkt_sub
            farmer_id = prod.get('farmer_id')
            farmer_name = prod.get('farmer_name', 'Farm Partner')
            
            order_items.append({
                'product_id': str(prod_id),
                'title': prod.get('title'),
                'image': (prod.get('images') or [''])[0],
                'price_per_unit': unit_price,
                'unit': prod.get('unit', 'kg'),
                'quantity': qty,
                'subtotal': sub,
                'market_price': mkt_price,
                'market_subtotal': mkt_sub,
                'savings': round(mkt_sub - sub, 2)
            })
            
        platform_fee = round(direct_subtotal * 0.03, 2)
        delivery_fee = 35.0
        total_amount = round(direct_subtotal + platform_fee + delivery_fee, 2)
        consumer_savings = round(max(0, traditional_market_subtotal - direct_subtotal), 2)
        farmer_earnings = round(direct_subtotal, 2)
        
        order_number = f"FC-{random.randint(100000, 999999)}"
        
        delivery_addr = data.get('delivery_address') or {
            'street': user.get('address', {}).get('street', '12 Green Park Avenue'),
            'city': user.get('address', {}).get('city', 'Pune'),
            'state': user.get('address', {}).get('state', 'Maharashtra'),
            'pincode': user.get('address', {}).get('pincode', '411001'),
            'phone': user.get('phone', '9876543210')
        }
        
        # Transparent payment labeling (Academic Demo / Simulated Settlement)
        raw_payment_method = data.get('payment_method', 'UPI / QR Code')
        payment_is_cod = 'cash' in raw_payment_method.lower()
        payment_gateway_note = "Cash on Delivery" if payment_is_cod else "Simulated Gateway (Academic Demo / Instant Settlement)"
        
        order_doc = {
            'order_number': order_number,
            'consumer_id': user['_id'],
            'consumer_name': user.get('name'),
            'consumer_email': user.get('email'),
            'consumer_phone': user.get('phone'),
            'farmer_id': farmer_id,
            'farmer_name': farmer_name,
            'items': order_items,
            'item_total': round(direct_subtotal, 2),
            'traditional_market_total': round(traditional_market_subtotal, 2),
            'consumer_savings': consumer_savings,
            'platform_fee': platform_fee,
            'delivery_fee': delivery_fee,
            'total_amount': total_amount,
            'farmer_earnings': farmer_earnings,
            'delivery_address': delivery_addr,
            'payment_method': raw_payment_method,
            'payment_gateway': payment_gateway_note,
            'payment_status': 'pending' if payment_is_cod else 'paid',
            'status': 'placed',
            'status_timeline': [
                {
                    'status': 'placed',
                    'title': 'Order Placed',
                    'timestamp': now.isoformat(),
                    'note': f"Direct order submitted to {farmer_name}. Payment verified via {payment_gateway_note}."
                }
            ],
            'tracking_number': f"TRK-{random.randint(1000000, 9999999)}",
            'delivery_estimate': 'Delivered in 24 - 48 Hours Fresh From Farm',
            'created_at': now,
            'updated_at': now
        }
        
        res = db.orders.insert_one(order_doc)
        order_doc['_id'] = res.inserted_id
        
        # Clear cart for user
        db.cart_items.delete_many({'user_id': user['_id']})
        
        # Record transaction with transparent reference
        db.transactions.insert_one({
            'order_id': res.inserted_id,
            'user_id': user['_id'],
            'amount': total_amount,
            'type': 'payment',
            'gateway': payment_gateway_note,
            'status': 'completed',
            'reference_id': f"TXN-DEMO-{random.randint(10000000, 99999999)}",
            'created_at': now
        })
        
        # Notify farmer and increment pending orders counter
        if farmer_id:
            db.notifications.insert_one({
                'user_id': farmer_id,
                'title': f'New Order #{order_number}',
                'message': f'Received new direct order worth ₹{total_amount} from {user.get("name")}',
                'type': 'order',
                'is_read': False,
                'created_at': now
            })
            db.farmer_profiles.update_one({'user_id': farmer_id}, {'$inc': {'pending_orders': 1}})
            
        return Response(serialize_doc(order_doc), status=status.HTTP_201_CREATED)

@api_view(['GET', 'PATCH'])
@jwt_required
def order_detail_status_view(request, pk):
    db = get_db()
    obj_id = to_object_id(pk)
    if not obj_id:
        return Response({'error': 'Invalid order ID'}, status=status.HTTP_400_BAD_REQUEST)
        
    order = db.orders.find_one({'_id': obj_id})
    if not order:
        return Response({'error': 'Order not found'}, status=status.HTTP_404_NOT_FOUND)
        
    user = request.user
    user_id_str = str(user['_id'])
    role = user.get('role', 'consumer')
    
    # Access control
    if role == 'consumer' and str(order.get('consumer_id')) != user_id_str:
        return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
    if role == 'farmer' and str(order.get('farmer_id')) != user_id_str and role != 'admin':
        return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)
        
    if request.method == 'GET':
        return Response(serialize_doc(order))
        
    elif request.method == 'PATCH':
        new_status = request.data.get('status')
        note = request.data.get('note', '')
        now = datetime.now(timezone.utc)
        
        valid_statuses = ['placed', 'accepted', 'preparing', 'shipped', 'delivered', 'cancelled']
        if new_status not in valid_statuses:
            return Response({'error': f'Invalid status. Allowed: {valid_statuses}'}, status=status.HTTP_400_BAD_REQUEST)
            
        # Role permission checks for transitions
        if role == 'consumer' and new_status != 'cancelled':
            return Response({'error': 'Consumers can only request order cancellation.'}, status=status.HTTP_403_FORBIDDEN)
        if role == 'consumer' and order.get('status') not in ['placed', 'accepted']:
            return Response({'error': 'Cannot cancel an order that is already preparing or shipped.'}, status=status.HTTP_400_BAD_REQUEST)
            
        status_titles = {
            'placed': 'Order Placed',
            'accepted': 'Accepted by Farmer',
            'preparing': 'Harvesting & Packing',
            'shipped': 'Dispatched for Delivery',
            'delivered': 'Delivered to Customer',
            'cancelled': 'Order Cancelled'
        }
        
        timeline_entry = {
            'status': new_status,
            'title': status_titles.get(new_status, new_status.title()),
            'timestamp': now.isoformat(),
            'note': note or f"Order marked as {new_status} by {user.get('name')}"
        }
        
        update_data = {
            'status': new_status,
            'updated_at': now
        }
        
        # If cancelled, restore stock!
        if new_status == 'cancelled' and order.get('status') != 'cancelled':
            for it in order.get('items', []):
                p_id = to_object_id(it.get('product_id'))
                q = float(it.get('quantity', 0))
                db.products.update_one({'_id': p_id}, {'$inc': {'available_stock': q, 'sales_count': -int(q)}})
                
        db.orders.update_one(
            {'_id': obj_id},
            {
                '$set': update_data,
                '$push': {'status_timeline': timeline_entry}
            }
        )
        
        # When order delivered, update farmer profile total sales & revenue
        if new_status == 'delivered' and order.get('status') != 'delivered':
            farmer_id = order.get('farmer_id')
            if farmer_id:
                earnings = float(order.get('farmer_earnings', 0))
                db.farmer_profiles.update_one(
                    {'user_id': farmer_id},
                    {
                        '$inc': {
                            'total_sales_count': 1,
                            'total_revenue': earnings,
                            'pending_orders': -1
                        }
                    }
                )
                
        updated_order = db.orders.find_one({'_id': obj_id})
        return Response(serialize_doc(updated_order))
