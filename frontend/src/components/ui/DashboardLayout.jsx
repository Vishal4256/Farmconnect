import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Sprout, ArrowLeft, LogOut, Store } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

function SidebarBody({
  portalTitle,
  navItems,
  activeTab,
  onSelectTab,
  onCloseMobile,
  sidebarHeader,
  sidebarFooter,
  onSignOut,
}) {
  return (
    <div className="flex flex-col h-full">
      {/* Brand / Portal Badge */}
      <div className="px-4 py-4 border-b border-[#F0F2F0] flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-[10px] bg-[#176B45] flex items-center justify-center text-white">
            <Sprout className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-sm text-[#1F2937] font-['Plus_Jakarta_Sans'] block leading-tight">
              Farm<span className="text-[#176B45]">Connect</span>
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
              {portalTitle}
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-[#64748B] hover:bg-[#F4F7F5]"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Profile / Context Card */}
      {sidebarHeader && <div className="p-4 border-b border-[#F0F2F0]">{sidebarHeader}</div>}

      {/* Navigation Links */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-[10px] text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#E9F5EE] text-[#176B45] border border-[#176B45]/15'
                  : 'text-[#64748B] hover:bg-[#F8FAF9] hover:text-[#1F2937] border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#176B45]' : 'text-[#94A3B8]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>
              {item.count !== undefined && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                    isActive
                      ? 'bg-[#176B45] text-white'
                      : 'bg-[#F4F7F5] text-[#64748B]'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Optional Footer Widget + Quick Return Links */}
      <div className="p-3 border-t border-[#F0F2F0] space-y-2.5">
        {sidebarFooter}
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <Link
            to="/marketplace"
            className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[11px] font-semibold text-[#64748B] hover:text-[#1F2937] hover:bg-[#F8FAF9] border border-[#E5E7EB]"
          >
            <Store className="w-3.5 h-3.5" />
            <span>Marketplace</span>
          </Link>
          <button
            type="button"
            onClick={onSignOut}
            className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[11px] font-semibold text-[#DC2626] hover:bg-red-50 border border-[#E5E7EB] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  portalTitle,
  portalSubtitle,
  navItems = [],
  activeTab,
  onTabChange,
  sidebarHeader,
  sidebarFooter,
  headerActions,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleSelectTab = (tabId) => {
    onTabChange(tabId);
    setMobileOpen(false);
  };

  const handleSignOut = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] flex">
      {/* Desktop Sticky White Sidebar */}
      <aside className="hidden lg:flex lg:w-64 xl:w-68 shrink-0 bg-white border-r border-[#E5E7EB] flex-col sticky top-16 h-[calc(100vh-4rem)]">
        <SidebarBody
          portalTitle={portalTitle}
          navItems={navItems}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onCloseMobile={() => setMobileOpen(false)}
          sidebarHeader={sidebarHeader}
          sidebarFooter={sidebarFooter}
          onSignOut={handleSignOut}
        />
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-[#1F2937]/40 backdrop-blur-[1px]"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full border-r border-[#E5E7EB] z-10 flex flex-col">
            <SidebarBody
              portalTitle={portalTitle}
              navItems={navItems}
              activeTab={activeTab}
              onSelectTab={handleSelectTab}
              onCloseMobile={() => setMobileOpen(false)}
              sidebarHeader={sidebarHeader}
              sidebarFooter={sidebarFooter}
              onSignOut={handleSignOut}
            />
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top White Context Bar */}
        <div className="bg-white border-b border-[#E5E7EB] px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-[10px] border border-[#E5E7EB] bg-white text-[#1F2937] hover:bg-[#F8FAF9] cursor-pointer"
                aria-label="Open menu"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-[#1F2937] font-['Plus_Jakarta_Sans']">
                  {portalTitle}
                </h1>
                {portalSubtitle && (
                  <p className="text-xs text-[#64748B] mt-0.5">{portalSubtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[10px] border border-[#E5E7EB] bg-white hover:bg-[#F8FAF9] text-xs font-semibold text-[#64748B] hover:text-[#1F2937] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Storefront</span>
              </Link>
              {headerActions}
            </div>
          </div>
        </div>

        {/* Workspace Canvas */}
        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="max-w-6xl mx-auto space-y-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
