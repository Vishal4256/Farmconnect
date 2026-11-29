import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  ShieldCheck,
  Scale,
  CheckCircle2,
  ArrowRight,
  Truck,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ordersAPI } from '../services/api';
import { Breadcrumb, Button, Card, EmptyState, Input, Badge } from '../components/ui';
import toast from 'react-hot-toast';

export default function CartCheckoutPage() {
  const { cartItems, summary, updateQuantity, removeFromCart, clearCart, refreshCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [deliveryAddress, setDeliveryAddress] = useState({
    street: user?.address?.street || 'Flat 402, Oakwood Residency, Baner Road',
    city: user?.address?.city || 'Pune',
    state: user?.address?.state || 'Maharashtra',
    pincode: user?.address?.pincode || '411045',
    phone: user?.phone || '+91 98450 12830',
  });

  const [paymentMethod, setPaymentMethod] = useState('UPI / QR Code');
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState(null);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      toast.error('Your cart is empty.');
      return;
    }
    if (!deliveryAddress.street || !deliveryAddress.city || !deliveryAddress.phone) {
      toast.error('Please enter complete delivery address and phone number.');
      return;
    }

    setSubmittingOrder(true);
    try {
      const payload = {
        delivery_address: deliveryAddress,
        payment_method: paymentMethod,
        items: cartItems.map((ci) => ({
          product_id: ci.product?.id || ci.product?._id || ci.product_id,
          quantity: ci.quantity || 1,
        })),
      };

      const res = await ordersAPI.create(payload);
      setOrderCompleted(res.data);
      toast.success('Order placed successfully direct from the farm!');
      await refreshCart();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to place order.');
    } finally {
      setSubmittingOrder(false);
    }
  };

  if (orderCompleted) {
    return (
      <div className="bg-[#F8FAF9] min-h-[80vh] py-16 px-4">
        <Card className="max-w-xl mx-auto text-center space-y-5 p-8">
          <div className="w-16 h-16 rounded-full bg-[#E9F5EE] text-[#16A34A] flex items-center justify-center mx-auto border border-[#176B45]/20">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <Badge variant="success">Direct Farm Order Confirmed</Badge>
            <h2 className="text-2xl font-extrabold text-[#1F2937] font-['Plus_Jakarta_Sans']">
              Order #{orderCompleted.order_number}
            </h2>
            <p className="text-sm text-[#64748B]">
              Dispatched to <strong className="text-[#1F2937]">{orderCompleted.farmer_name}</strong>. Your harvest will be picked fresh and delivered within 24–48 hours.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#E9F5EE] border border-[#176B45]/20 text-xs font-semibold text-[#176B45]">
            You saved ₹{orderCompleted.consumer_savings} by ordering directly from the farmer.
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Button
              onClick={() => navigate('/consumer/dashboard?tab=tracking')}
              className="w-full sm:w-auto"
            >
              <span>Track Order Live</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setOrderCompleted(null);
                navigate('/marketplace');
              }}
              className="w-full sm:w-auto"
            >
              Continue Shopping
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="bg-[#F8FAF9] min-h-[75vh] py-16 px-4">
        <div className="max-w-xl mx-auto">
          <EmptyState
            icon={ShoppingBag}
            title="Your Direct Cart is Empty"
            description="Explore fresh harvests from verified growers and enjoy transparent farm-gate pricing without middleman markups."
            action={
              <Link to="/marketplace">
                <Button size="md">
                  <ShoppingBag className="w-4 h-4" />
                  <span>Explore Marketplace</span>
                </Button>
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAF9] min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <Breadcrumb
          items={[
            { label: 'Marketplace', to: '/marketplace' },
            { label: 'Cart & Checkout' },
          ]}
        />

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F2937] font-['Plus_Jakarta_Sans']">
              Cart &amp; Direct Checkout
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] mt-1">
              Review your farm basket and complete your direct order.
            </p>
          </div>
        </div>

        {/* Savings Callout Bar */}
        {summary.total_savings > 0 && (
          <div className="p-4 rounded-xl bg-[#E9F5EE] border border-[#176B45]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-white text-[#176B45] flex items-center justify-center border border-[#176B45]/15 shrink-0">
                <Scale className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#176B45]">
                  Direct Savings: ₹{summary.total_savings} ({summary.savings_percent}% saved vs traditional retail)
                </div>
                <div className="text-[11px] text-[#64748B]">
                  100% of crop value goes directly to the farmer upon verified delivery.
                </div>
              </div>
            </div>
            <Badge variant="neutral">Retail equivalent: ₹{summary.traditional_total}</Badge>
          </div>
        )}

        {/* Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Cart Items (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            <Card padding="p-0" className="overflow-hidden">
              <div className="px-6 py-4 border-b border-[#F0F2F0] flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                  Basket Items ({summary.item_count || cartItems.length})
                </h2>
                <button
                  type="button"
                  onClick={clearCart}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DC2626] hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear Cart
                </button>
              </div>

              <div className="divide-y divide-[#F0F2F0]">
                {cartItems.map((item) => {
                  const prod = item.product || {};
                  const image =
                    (prod.images && prod.images[0]) ||
                    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=300&q=80';
                  const unitPrice = Number(prod.price_per_unit || 0);
                  const marketPrice = Number(prod.market_price || Math.round(unitPrice * 1.38));
                  const itemSavings = Math.round(Math.max(0, (marketPrice - unitPrice) * item.quantity) * 100) / 100;

                  return (
                    <div key={item.id || item._id} className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                      <img
                        src={image}
                        alt={prod.title}
                        className="w-18 h-18 rounded-lg object-cover border border-[#E5E7EB] shrink-0"
                      />

                      <div className="flex-1 min-w-0 space-y-1">
                        <Link
                          to={`/products/${prod.id || prod._id}`}
                          className="font-bold text-sm text-[#1F2937] hover:text-[#176B45] truncate block"
                        >
                          {prod.title}
                        </Link>
                        <div className="text-xs text-[#64748B]">
                          ₹{unitPrice}/{prod.unit || 'kg'} • {prod.farmer_name || 'Verified Farmer'}
                        </div>
                        {itemSavings > 0 && (
                          <div className="text-[11px] font-semibold text-[#16A34A]">
                            Saves ₹{itemSavings} vs retail
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4">
                        <div className="flex items-center border border-[#E5E7EB] rounded-lg bg-[#F8FAF9] p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id || item._id, (item.quantity || 1) - 1)
                            }
                            className="w-7 h-7 rounded-md hover:bg-white text-[#1F2937] font-semibold text-xs flex items-center justify-center cursor-pointer"
                          >
                            -
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-[#1F2937]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.id || item._id, (item.quantity || 1) + 1)
                            }
                            className="w-7 h-7 rounded-md hover:bg-white text-[#1F2937] font-semibold text-xs flex items-center justify-center cursor-pointer"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right min-w-[68px]">
                          <div className="font-bold text-sm text-[#1F2937]">
                            ₹{Math.round(unitPrice * item.quantity)}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id || item._id)}
                            className="text-[11px] text-[#64748B] hover:text-[#DC2626] mt-0.5 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card padding="p-4" className="flex items-center gap-3 text-xs text-[#64748B]">
              <Truck className="w-4 h-4 text-[#176B45] shrink-0" />
              <span>
                Freshly harvested upon confirmation and dispatched directly to your doorstep within 24–48 hours.
              </span>
            </Card>
          </div>

          {/* Right: Checkout Form & Summary (5 Cols) */}
          <div className="lg:col-span-5">
            <Card className="sticky top-24">
              <form onSubmit={handleCheckout} className="space-y-5">
                <h2 className="text-base font-bold text-[#1F2937] font-['Plus_Jakarta_Sans'] pb-3 border-b border-[#F0F2F0]">
                  Delivery &amp; Order Summary
                </h2>

                {/* Delivery Address */}
                <div className="space-y-3">
                  <Input
                    label="Street Address"
                    required
                    value={deliveryAddress.street}
                    onChange={(e) =>
                      setDeliveryAddress({ ...deliveryAddress, street: e.target.value })
                    }
                    placeholder="Apartment, house no., street"
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="City"
                      required
                      value={deliveryAddress.city}
                      onChange={(e) =>
                        setDeliveryAddress({ ...deliveryAddress, city: e.target.value })
                      }
                    />
                    <Input
                      label="Pincode"
                      required
                      value={deliveryAddress.pincode}
                      onChange={(e) =>
                        setDeliveryAddress({ ...deliveryAddress, pincode: e.target.value })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="State"
                      required
                      value={deliveryAddress.state}
                      onChange={(e) =>
                        setDeliveryAddress({ ...deliveryAddress, state: e.target.value })
                      }
                    />
                    <Input
                      label="Phone Number"
                      required
                      value={deliveryAddress.phone}
                      onChange={(e) =>
                        setDeliveryAddress({ ...deliveryAddress, phone: e.target.value })
                      }
                    />
                  </div>
                </div>

                {/* Payment Method */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-[#1F2937]">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {['UPI / QR Code', 'Cash on Delivery'].map((method) => {
                      const active = paymentMethod === method;
                      return (
                        <button
                          type="button"
                          key={method}
                          onClick={() => setPaymentMethod(method)}
                          className={`py-2.5 px-3 rounded-[10px] border text-xs font-semibold text-center transition-all cursor-pointer ${
                            active
                              ? 'border-[#176B45] bg-[#E9F5EE] text-[#176B45]'
                              : 'border-[#E5E7EB] bg-white text-[#64748B] hover:text-[#1F2937]'
                          }`}
                        >
                          {method}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Breakdown */}
                <div className="pt-4 border-t border-[#F0F2F0] space-y-2 text-xs">
                  <div className="flex justify-between text-[#64748B]">
                    <span>Farmer Harvest Subtotal</span>
                    <span className="font-semibold text-[#1F2937]">₹{summary.direct_total}</span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>Platform Operational Fee (3%)</span>
                    <span>₹{summary.platform_fee}</span>
                  </div>
                  <div className="flex justify-between text-[#64748B]">
                    <span>Delivery Charges</span>
                    <span>₹{summary.delivery_fee}</span>
                  </div>
                  <div className="flex justify-between text-[#16A34A] font-semibold pt-1.5 border-t border-[#F0F2F0]">
                    <span>Middleman Markup Eliminated</span>
                    <span>- ₹{summary.total_savings}</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#1F2937] pt-2.5 border-t border-[#E5E7EB]">
                    <span>Final Amount</span>
                    <span className="text-[#176B45]">₹{summary.total_amount}</span>
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  loading={submittingOrder}
                  className="w-full"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {submittingOrder
                      ? 'Confirming Order...'
                      : `Place Direct Order • ₹${summary.total_amount}`}
                  </span>
                </Button>

                <p className="text-[11px] text-[#64748B] text-center">
                  100% crop value settled directly to the farmer upon verified delivery.
                </p>
              </form>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
