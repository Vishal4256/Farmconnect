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
  ArrowUp,
} from 'lucide-react';
import { homepageAPI } from '../services/api';
import Modal from './ui/Modal';
import Button from './ui/Button';
import BrandLogo, { SHELL_CSS } from './BrandLogo';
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
        toast(res.data.message);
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

  const linkClass = 'text-sm text-white/70 hover:text-white transition-colors cursor-pointer text-left';
  const headingClass = 'fc-display text-base text-white mb-4';
  const iconBtn =
    'w-10 h-10 inline-flex items-center justify-center rounded-full border border-white/20 text-white/70 hover:bg-white hover:text-[#0E3F2B] hover:border-white transition-colors cursor-pointer';

  return (
    <footer className="fc-shell bg-[#0E3F2B] text-white">
      <style>{SHELL_CSS}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-8">
        {/* Newsletter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-end pb-14 sm:pb-16 border-b border-white/15">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#9FE3BD]">
              <Mail className="w-4 h-4" />
              Seasonal Harvest Dispatch
            </div>
            <h4 className="fc-display text-4xl sm:text-5xl leading-[1.02]">
              Subscribe to weekly harvest updates
            </h4>
            <p className="text-base text-white/65 max-w-lg leading-relaxed">
              Get notified when seasonal crops—strawberries, mangoes, heirloom greens—are freshly picked by local farmers.
            </p>
          </div>

          <form onSubmit={handleNewsletterSubmit} className="lg:col-span-5" noValidate>
            <label htmlFor="footer-newsletter" className="sr-only">
              Email address
            </label>
            <div className="flex items-center gap-2 rounded-full bg-white/10 border border-white/20 p-1.5 pl-5 focus-within:border-[#7FE0B0] focus-within:bg-white/15 transition-colors">
              <input
                id="footer-newsletter"
                type="email"
                placeholder="Enter your email address..."
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 min-w-0 bg-transparent text-sm text-white placeholder:text-white/50 focus:outline-none py-2"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[#2FBF7F] hover:bg-[#46D391] disabled:opacity-70 disabled:cursor-not-allowed text-[#06281B] text-sm font-semibold px-5 py-2.5 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{subscribing ? 'Subscribing...' : 'Subscribe'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Brand + links */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 py-14 sm:py-16">
          <div className="lg:col-span-5 space-y-6">
            <BrandLogo tone="dark" />
            <p className="text-sm sm:text-base text-white/65 leading-relaxed max-w-sm">
              Direct farmer-to-consumer agricultural commerce. Farmers earn fair value without middlemen while households receive fresh, traceable harvests.
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveModal(modalContents.contact)}
                className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white hover:bg-white/10 px-3.5 py-2 rounded-full border border-white/20 transition-colors cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[#7FE0B0]" />
                <span>Mumbai &amp; Nashik Agro Hub</span>
              </button>
              <a
                href="#price-transparency"
                onClick={(e) => {
                  if (onOpenCalculator) {
                    e.preventDefault();
                    onOpenCalculator();
                  }
                }}
                className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white hover:bg-white/10 px-3.5 py-2 rounded-full border border-white/20 transition-colors"
              >
                <Scale className="w-4 h-4 text-[#7FE0B0]" />
                <span>Margin Calculator</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-10">
            {/* Platform */}
            <div>
              <h5 className={headingClass}>Platform</h5>
              <ul className="space-y-3">
                <li>
                  <button type="button" onClick={() => setActiveModal(modalContents.about)} className={linkClass}>
                    About FarmConnect
                  </button>
                </li>
                <li>
                  <a href="/#how-it-works" className={linkClass}>
                    How It Works
                  </a>
                </li>
                <li>
                  <Link to="/marketplace" className={linkClass}>
                    Marketplace Directory
                  </Link>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveModal(modalContents.contact)} className={linkClass}>
                    Contact Support
                  </button>
                </li>
              </ul>
            </div>

            {/* For Farmers */}
            <div>
              <h5 className={headingClass}>For Farmers</h5>
              <ul className="space-y-3">
                <li>
                  <Link
                    to="/register?role=farmer"
                    className="text-sm font-semibold text-[#7FE0B0] hover:text-white transition-colors"
                  >
                    Become a Verified Seller
                  </Link>
                </li>
                <li>
                  <Link to="/farmer/dashboard" className={linkClass}>
                    Farmer Dashboard
                  </Link>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveModal(modalContents.guidelines)} className={linkClass}>
                    Quality Guidelines
                  </button>
                </li>
              </ul>
            </div>

            {/* Buyers & Policies */}
            <div className="col-span-2 sm:col-span-1">
              <h5 className={headingClass}>Buyers &amp; Policies</h5>
              <ul className="space-y-3">
                <li>
                  <Link to="/consumer/dashboard?tab=tracking" className={linkClass}>
                    Order Tracking
                  </Link>
                </li>
                <li>
                  <Link to="/cart" className={linkClass}>
                    Cart &amp; Checkout
                  </Link>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveModal(modalContents.refund)} className={linkClass}>
                    Freshness &amp; Refunds
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => setActiveModal(modalContents.privacy)} className={linkClass}>
                    Privacy Policy
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 pt-8 border-t border-white/15 text-sm text-white/60">
          <p className="text-center lg:text-left">
            © {new Date().getFullYear()} FarmConnect Marketplace. All rights reserved.
          </p>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveModal(modalContents.privacy)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy
            </button>
            <span className="text-white/25" aria-hidden="true">•</span>
            <button
              type="button"
              onClick={() => setActiveModal(modalContents.terms)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms
            </button>
            <span className="text-white/25" aria-hidden="true">•</span>
            <Link to="/admin/dashboard" className="text-[#7FE0B0] font-medium hover:underline">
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
              className={iconBtn}
            >
              <Globe className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={() => setActiveModal(modalContents.contact)}
              aria-label="Contact"
              className={iconBtn}
            >
              <Mail className="w-4 h-4" />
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
              className={iconBtn}
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              className="ml-2 w-10 h-10 inline-flex items-center justify-center rounded-full bg-[#2FBF7F] text-[#06281B] hover:bg-[#46D391] transition-colors cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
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