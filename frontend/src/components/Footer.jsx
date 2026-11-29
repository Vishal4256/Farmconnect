import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  Send,
  CheckCircle,
  FileText,
  Scale,
  Globe,
  Share2,
} from 'lucide-react';
import { homepageAPI } from '../services/api';
import Modal from './ui/Modal';
import Button from './ui/Button';
import toast from 'react-hot-toast';

export default function Footer({ onOpenCalculator }) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [activeModal, setActiveModal] = useState(null);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    const email = newsletterEmail.trim().toLowerCase();

    if (!email) {
      toast.error('Please enter your email address.');
      return;
    }

    const emailRegex = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/;
    if (!emailRegex.test(email)) {
      toast.error('Please enter a valid email address.');
      return;
    }

    try {
      setSubscribing(true);
      const res = await homepageAPI.subscribeNewsletter(email);
      if (res.data?.already_subscribed) {
        toast(res.data.message, { icon: 'ℹ️' });
      } else {
        toast.success(res.data?.message || 'Thank you for subscribing to harvest updates!');
        setNewsletterEmail('');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Subscription failed. Please try again.');
    } finally {
      setSubscribing(false);
    }
  };

  const modalContents = {
    about: {
      title: 'About FarmConnect',
      icon: Sprout,
      content: (
        <div className="space-y-3 text-sm text-[#64748B] leading-relaxed">
          <p>
            <strong className="text-[#1F2937]">FarmConnect</strong> is a direct agricultural marketplace engineered to eliminate multi-tiered intermediaries and auction brokers between cultivators and buyers.
          </p>
          <p>
            In traditional chains, farmers receive a fraction of the retail price while consumers pay inflated rates for cold-stored produce. FarmConnect transfers 100% of the listed crop value directly to growers while providing fresh harvests within 24 hours.
          </p>
          <div className="p-3.5 bg-[#E9F5EE] rounded-xl border border-[#176B45]/20 text-xs font-semibold text-[#176B45]">
            Headquarters: AgriTech Center, Mumbai, India • Partnered with regional farmer cooperatives.
          </div>
        </div>
      ),
    },
    guidelines: {
      title: 'Cultivator Guidelines & Quality Standards',
      icon: ShieldCheck,
      content: (
        <div className="space-y-3 text-sm text-[#64748B] leading-relaxed">
          <p>Every registered farmer adheres to our direct-to-consumer quality promise:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#1F2937]">
            <li><strong>Authentic Harvests:</strong> Only list crops grown directly on verified landholdings.</li>
            <li><strong>Morning Harvest Dispatch:</strong> Perishable produce is picked fresh within 24 hours of order confirmation.</li>
            <li><strong>Zero Artificial Ripeners:</strong> Chemical wax coatings and calcium carbide ripening are strictly prohibited.</li>
            <li><strong>Transparent Pricing:</strong> Honest farm-gate pricing that ensures fair earnings and clear buyer savings.</li>
          </ul>
        </div>
      ),
    },
    contact: {
      title: 'Contact Platform Support',
      icon: Phone,
      content: (
        <div className="space-y-4 text-sm text-[#64748B] leading-relaxed">
          <p>Our farmer and buyer support team is available Monday to Saturday, 7:00 AM to 8:00 PM IST.</p>
          <div className="space-y-2 text-xs text-[#1F2937]">
            <div className="flex items-center gap-2.5 p-3 bg-[#F8FAF9] rounded-xl border border-[#E5E7EB]">
              <Phone className="w-4 h-4 text-[#176B45]" />
              <span>Toll Free Helpline: <strong>+91 1800-FARM-DIRECT</strong></span>
            </div>
            <div className="flex items-center gap-2.5 p-3 bg-[#F8FAF9] rounded-xl border border-[#E5E7EB]">
              <Mail className="w-4 h-4 text-[#176B45]" />
              <span>Direct Inquiries: <strong>support@farmconnect.org</strong></span>
            </div>
            <div className="flex items-center gap-2.5 p-3 bg-[#F8FAF9] rounded-xl border border-[#E5E7EB]">
              <MapPin className="w-4 h-4 text-[#176B45]" />
              <span>Regional Hub: <strong>Ozar Agro Park, Nashik, Maharashtra 422206</strong></span>
            </div>
          </div>
        </div>
      ),
    },
    privacy: {
      title: 'Privacy & Data Protection Policy',
      icon: FileText,
      content: (
        <div className="space-y-3 text-sm text-[#64748B] leading-relaxed">
          <p>FarmConnect respects your privacy and upholds strict data protection standards.</p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#1F2937]">
            <li>We never sell or lease user contact data to commercial food or advertising brokers.</li>
            <li>Farmer land verification records are accessible only by authorized compliance administrators.</li>
            <li>Authentication and session data are protected using industry-standard JWT and bcrypt hashing.</li>
          </ul>
        </div>
      ),
    },
    terms: {
      title: 'Platform Terms & Fair Trade Conditions',
      icon: FileText,
      content: (
        <div className="space-y-3 text-sm text-[#64748B] leading-relaxed">
          <p>By using FarmConnect, buyers and growers agree to transparent, fair-trade standards.</p>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#1F2937]">
            <li><strong>Direct Payouts:</strong> Order funds are settled directly to the farmer upon verified delivery.</li>
            <li><strong>Accurate Weights:</strong> All crops are weighed on calibrated scales prior to dispatch.</li>
            <li><strong>Transparent Fees:</strong> The flat 3% platform operational fee and delivery charge are itemized before checkout.</li>
          </ul>
        </div>
      ),
    },
    refund: {
      title: '100% Freshness Guarantee & Refund Policy',
      icon: CheckCircle,
      content: (
        <div className="space-y-3 text-sm text-[#64748B] leading-relaxed">
          <p>We stand behind every single harvest delivered through FarmConnect.</p>
          <div className="p-3.5 bg-[#E9F5EE] rounded-xl border border-[#176B45]/20 text-xs text-[#176B45] font-medium">
            <strong>Freshness Guarantee:</strong> If any produce arrives damaged, wilted, or below grade, report it within 12 hours for an immediate refund or replacement harvest.
          </div>
        </div>
      ),
    },
  };

  return (
    <footer className="bg-[#F8FAF9] text-[#1F2937] border-t border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        {/* Newsletter Banner */}
        <div className="bg-white rounded-xl p-6 sm:p-8 border border-[#E5E7EB] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-lg space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#176B45]">
              <Mail className="w-3.5 h-3.5" />
              Seasonal Harvest Dispatch
            </div>
            <h4 className="text-lg font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
              Subscribe to weekly harvest updates
            </h4>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Get notified when seasonal crops—strawberries, mangoes, heirloom greens—are freshly picked by local farmers.
            </p>
          </div>

          <form onSubmit={handleNewsletterSubmit} className="w-full lg:w-auto flex flex-col sm:flex-row gap-2.5">
            <input
              type="email"
              placeholder="Enter your email address..."
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="px-3.5 py-2.5 rounded-[10px] bg-white border border-[#E5E7EB] text-sm text-[#1F2937] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#176B45] focus:ring-2 focus:ring-[#176B45]/15 min-w-[260px]"
            />
            <Button type="submit" loading={subscribing} size="md" className="shrink-0">
              <Send className="w-3.5 h-3.5" />
              <span>{subscribing ? 'Subscribing...' : 'Subscribe'}</span>
            </Button>
          </form>
        </div>

        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-[#E5E7EB]">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[10px] bg-[#176B45] flex items-center justify-center text-white">
                <Sprout className="w-5 h-5" />
              </div>
              <span className="font-bold text-xl tracking-tight text-[#1F2937] font-['Plus_Jakarta_Sans']">
                Farm<span className="text-[#176B45]">Connect</span>
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed max-w-sm">
              Direct farmer-to-consumer agricultural commerce. Farmers earn fair value without middlemen while households receive fresh, traceable harvests.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setActiveModal(modalContents.contact)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#176B45] bg-white px-3 py-1.5 rounded-lg border border-[#E5E7EB] transition-colors cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5 text-[#176B45]" />
                <span>Mumbai & Nashik Agro Hub</span>
              </button>
              <a
                href="#price-transparency"
                onClick={(e) => {
                  if (onOpenCalculator) {
                    e.preventDefault();
                    onOpenCalculator();
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#176B45] bg-white px-3 py-1.5 rounded-lg border border-[#E5E7EB] transition-colors"
              >
                <Scale className="w-3.5 h-3.5 text-[#176B45]" />
                <span>Margin Calculator</span>
              </a>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h5 className="text-xs font-semibold uppercase tracking-wider text-[#1F2937] mb-3.5">
              Platform
            </h5>
            <ul className="space-y-2.5 text-xs text-[#64748B]">
              <li>
                <button
                  type="button"
                  onClick={() => setActiveModal(modalContents.about)}
                  className="hover:text-[#176B45] transition-colors cursor-pointer"
                >
                  About FarmConnect
                </button>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-[#176B45] transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <Link to="/marketplace" className="hover:text-[#176B45] transition-colors">
                  Marketplace Directory
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveModal(modalContents.contact)}
                  className="hover:text-[#176B45] transition-colors cursor-pointer"
                >
                  Contact Support
                </button>
              </li>
            </ul>
          </div>

          {/* For Farmers */}
          <div>
            <h5 className="text-xs font-semibold uppercase tracking-wider text-[#1F2937] mb-3.5">
              For Farmers
            </h5>
            <ul className="space-y-2.5 text-xs text-[#64748B]">
              <li>
                <Link to="/register?role=farmer" className="hover:text-[#176B45] font-semibold text-[#176B45] transition-colors">
                  Become a Verified Seller
                </Link>
              </li>
              <li>
                <Link to="/farmer/dashboard" className="hover:text-[#176B45] transition-colors">
                  Farmer Dashboard
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveModal(modalContents.guidelines)}
                  className="text-left hover:text-[#176B45] transition-colors cursor-pointer"
                >
                  Quality Guidelines
                </button>
              </li>
            </ul>
          </div>

          {/* Buyers & Policies */}
          <div>
            <h5 className="text-xs font-semibold uppercase tracking-wider text-[#1F2937] mb-3.5">
              Buyers & Policies
            </h5>
            <ul className="space-y-2.5 text-xs text-[#64748B]">
              <li>
                <Link to="/consumer/dashboard?tab=tracking" className="hover:text-[#176B45] transition-colors">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#176B45] transition-colors">
                  Cart & Checkout
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveModal(modalContents.refund)}
                  className="text-left hover:text-[#176B45] transition-colors cursor-pointer"
                >
                  Freshness & Refunds
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveModal(modalContents.privacy)}
                  className="text-left hover:text-[#176B45] transition-colors cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Social Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <p>© {new Date().getFullYear()} FarmConnect Marketplace. All rights reserved.</p>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveModal(modalContents.privacy)}
              className="hover:text-[#1F2937] transition-colors cursor-pointer"
            >
              Privacy
            </button>
            <span className="text-[#E5E7EB]">•</span>
            <button
              type="button"
              onClick={() => setActiveModal(modalContents.terms)}
              className="hover:text-[#1F2937] transition-colors cursor-pointer"
            >
              Terms
            </button>
            <span className="text-[#E5E7EB]">•</span>
            <Link to="/admin/dashboard" className="text-[#176B45] font-medium hover:underline">
              Admin Console
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="https://farmconnect.org"
              onClick={(e) => {
                e.preventDefault();
                setActiveModal(modalContents.about);
              }}
              aria-label="Website"
              className="p-2 rounded-lg bg-white border border-[#E5E7EB] text-[#64748B] hover:text-[#176B45] transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setActiveModal(modalContents.contact)}
              aria-label="Contact"
              className="p-2 rounded-lg bg-white border border-[#E5E7EB] text-[#64748B] hover:text-[#176B45] transition-colors cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (navigator.clipboard) {
                  navigator.clipboard.writeText(window.location.origin);
                  toast.success('Marketplace link copied to clipboard');
                }
              }}
              aria-label="Share FarmConnect"
              className="p-2 rounded-lg bg-white border border-[#E5E7EB] text-[#64748B] hover:text-[#176B45] transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Policy / Info Modal */}
      <Modal
        isOpen={!!activeModal}
        onClose={() => setActiveModal(null)}
        title={activeModal?.title}
        icon={activeModal?.icon}
        footer={
          <Button onClick={() => setActiveModal(null)} size="sm">
            Close
          </Button>
        }
      >
        {activeModal?.content}
      </Modal>
    </footer>
  );
}
