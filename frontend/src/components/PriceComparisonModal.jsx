import React, { useState, useEffect } from 'react';
import { X, Scale, TrendingUp, CheckCircle, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from './ui/Button';

export default function PriceComparisonModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [selectedCrop, setSelectedCrop] = useState('tomatoes');
  const [quantity, setQuantity] = useState(10);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const cropPresets = {
    tomatoes: { name: 'Desi Organic Tomatoes', farmerPrice: 28, middlemanPrice: 45, unit: 'kg', icon: '🍅' },
    onions: { name: 'Nashik Red Onions', farmerPrice: 32, middlemanPrice: 48, unit: 'kg', icon: '🧅' },
    carrots: { name: 'Hillside Orange Carrots', farmerPrice: 40, middlemanPrice: 65, unit: 'kg', icon: '🥕' },
    spinach: { name: 'Baby Spinach (Palak)', farmerPrice: 20, middlemanPrice: 35, unit: 'bunch', icon: '🥬' },
    strawberries: { name: 'Mountain Strawberries', farmerPrice: 110, middlemanPrice: 180, unit: 'box', icon: '🍓' },
  };

  const currentCrop = cropPresets[selectedCrop];
  const directFarmerTotal = currentCrop.farmerPrice * quantity;
  const platformFee = Math.round(directFarmerTotal * 0.03 * 100) / 100;
  const deliveryEstimate = 35;
  const finalConsumerPaid = directFarmerTotal + platformFee + deliveryEstimate;

  const traditionalMiddlemanTotal = currentCrop.middlemanPrice * quantity;
  const consumerSavings = Math.max(0, traditionalMiddlemanTotal - finalConsumerPaid);
  const savingsPercent = Math.round((consumerSavings / traditionalMiddlemanTotal) * 100);

  const traditionalFarmerReceipt = Math.round(currentCrop.farmerPrice * 0.7 * quantity);
  const extraFarmerEarnings = directFarmerTotal - traditionalFarmerReceipt;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-[#1F2937]/40 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-3xl bg-white rounded-[14px] shadow-[0_20px_40px_-12px_rgba(15,23,42,0.16)] border border-[#E5E7EB] overflow-hidden z-10 my-8"
      >
        {/* Clean White Header */}
        <div className="px-6 py-5 border-b border-[#F0F2F0] bg-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[10px] bg-[#E9F5EE] text-[#176B45] flex items-center justify-center border border-[#176B45]/15">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                Middleman Margin Comparison Engine
              </h3>
              <p className="text-xs text-[#64748B]">
                Compare direct farm-gate payouts against traditional multi-tier broker supply chains.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#1F2937] hover:bg-[#F4F7F5] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Disclaimer */}
          <div className="flex items-start gap-2.5 p-3.5 bg-[#F8FAF9] border border-[#E5E7EB] rounded-xl text-xs text-[#64748B] leading-relaxed">
            <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[#1F2937]">Market Benchmark Note:</strong> Traditional retail figures represent typical wholesale mandi and urban retail price spreads.
            </span>
          </div>

          {/* Crop Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2">
              Select Agricultural Commodity
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {Object.entries(cropPresets).map(([key, item]) => (
                <button
                  type="button"
                  key={key}
                  onClick={() => setSelectedCrop(key)}
                  className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                    selectedCrop === key
                      ? 'border-[#176B45] bg-[#E9F5EE] text-[#176B45] font-semibold'
                      : 'border-[#E5E7EB] bg-white hover:bg-[#F8FAF9] text-[#1F2937]'
                  }`}
                >
                  <span className="text-xl">{item.icon}</span>
                  <span className="text-xs leading-tight line-clamp-1">{item.name.split(' ')[0]}</span>
                  <span className="text-[11px] font-semibold text-[#176B45]">
                    ₹{item.farmerPrice}/{item.unit}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Quantity Slider */}
          <div className="bg-[#F8FAF9] p-4 rounded-xl border border-[#E5E7EB]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#1F2937]">Purchase Volume</span>
              <span className="text-sm font-bold text-[#176B45] bg-white px-3 py-1 rounded-lg border border-[#E5E7EB]">
                {quantity} {currentCrop.unit}
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full h-2 bg-[#E5E7EB] rounded-lg appearance-none cursor-pointer accent-[#176B45]"
            />
            <div className="flex justify-between text-[11px] text-[#64748B] mt-1.5">
              <span>1 {currentCrop.unit}</span>
              <span>25 {currentCrop.unit} (Household)</span>
              <span>50 {currentCrop.unit} (Bulk)</span>
            </div>
          </div>

          {/* Comparison Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Traditional */}
            <div className="p-5 rounded-xl bg-white border border-[#E5E7EB] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#DC2626] bg-red-50 px-2.5 py-0.5 rounded-full border border-red-200">
                  Traditional Supply Chain
                </span>
                <TrendingUp className="w-4 h-4 text-[#DC2626]" />
              </div>

              <div>
                <div className="text-2xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                  ₹{traditionalMiddlemanTotal}
                </div>
                <div className="text-xs text-[#64748B]">
                  ₹{currentCrop.middlemanPrice} per {currentCrop.unit} at retail
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-[#64748B] border-t border-[#F0F2F0] pt-3">
                <div className="flex justify-between">
                  <span>Estimated farmer receipt:</span>
                  <span className="font-semibold text-[#1F2937]">~₹{traditionalFarmerReceipt}</span>
                </div>
                <div className="flex justify-between">
                  <span>Mandi brokers & agents:</span>
                  <span className="font-medium text-[#DC2626]">+ ₹{Math.round(traditionalMiddlemanTotal * 0.22)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Wholesalers & distributors:</span>
                  <span className="font-medium text-[#DC2626]">+ ₹{Math.round(traditionalMiddlemanTotal * 0.25)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Retailer markup:</span>
                  <span className="font-medium text-[#DC2626]">+ ₹{Math.round(traditionalMiddlemanTotal * 0.18)}</span>
                </div>
              </div>
            </div>

            {/* FarmConnect Direct */}
            <div className="p-5 rounded-xl bg-[#F8FAF9] border-2 border-[#176B45] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#176B45] bg-[#E9F5EE] px-2.5 py-0.5 rounded-full border border-[#176B45]/20">
                  FarmConnect Direct
                </span>
                <CheckCircle className="w-4 h-4 text-[#16A34A]" />
              </div>

              <div>
                <div className="text-2xl font-bold text-[#176B45] font-['Plus_Jakarta_Sans']">
                  ₹{finalConsumerPaid}
                </div>
                <div className="text-xs text-[#64748B]">
                  ₹{currentCrop.farmerPrice}/{currentCrop.unit} direct + transparent logistics
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-[#64748B] border-t border-[#E5E7EB] pt-3">
                <div className="flex justify-between">
                  <span>Direct farmer selling price:</span>
                  <span className="font-semibold text-[#1F2937]">₹{directFarmerTotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Platform operational fee (3%):</span>
                  <span>₹{platformFee}</span>
                </div>
                <div className="flex justify-between">
                  <span>Direct harvest dispatch:</span>
                  <span>₹{deliveryEstimate}</span>
                </div>
                <div className="flex justify-between text-[#176B45] font-bold pt-1.5 border-t border-[#E5E7EB]">
                  <span>Farmer net payout:</span>
                  <span>₹{directFarmerTotal} (100% crop value)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Summary Bar */}
          <div className="bg-[#E9F5EE] border border-[#176B45]/20 p-4 sm:p-5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-[#176B45] font-semibold">
                Double-Sided Impact
              </div>
              <div className="text-lg font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                Consumer Saves ₹{consumerSavings} ({savingsPercent}%)
              </div>
              <p className="text-xs text-[#64748B] mt-0.5">
                Farmer earns <strong className="text-[#176B45]">₹{extraFarmerEarnings} more</strong> than traditional mandi sales.
              </p>
            </div>
            <Button
              onClick={() => {
                onClose();
                navigate('/marketplace');
              }}
              size="md"
              className="shrink-0"
            >
              Explore Marketplace
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
