import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, X, LayoutDashboard, Users, Wallet, ArrowLeftRight, Coins, Settings, CreditCard, ShieldAlert, Key } from 'lucide-react';
import { uiStore } from '@/store/uiStore';
import { SIDEBAR_MENU_ITEMS } from '@/utils/constants';
import { cn } from '@/utils/cn';

const iconMap: Record<string, React.ElementType> = {
  LayoutDashboard,
  Users,
  Wallet,
  ArrowLeftRight,
  Coins,
  Settings,
  CreditCard,
  ShieldAlert,
  Key,
};

export const Sidebar: React.FC = () => {
  const { sidebarOpen, toggleSidebar, isMobile } = uiStore();
  const location = useLocation();

  return (
    <>
      {isMobile && (
        <button
          onClick={toggleSidebar}
          className="fixed top-4 left-4 z-50 p-2 bg-white rounded-md shadow-md lg:hidden"
        >
          {sidebarOpen ? <X /> : <Menu />}
        </button>
      )}
      
      <aside
        className={cn(
          'fixed top-0 left-0 z-40 h-screen bg-sidebar text-white transition-transform duration-300 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
          isMobile ? 'w-64' : 'w-64'
        )}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-center h-16 border-b border-gray-700">
            <h1 className="text-xl font-bold">PayWallet Admin</h1>
          </div>
          
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-3">
              {SIDEBAR_MENU_ITEMS.map((item) => {
                const Icon = iconMap[item.icon] || Menu;
                const isActive = location.pathname === item.path;
                
                return (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      className={cn(
                        'flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-primary-700 text-white'
                          : 'text-gray-300 hover:bg-sidebar hover:text-white'
                      )}
                      onClick={() => {
                        if (isMobile) toggleSidebar();
                      }}
                    >
                      <Icon className="w-5 h-5 mr-3" />
                      {item.title}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </nav>
          
          <div className="p-4 border-t border-gray-700">
            <p className="text-xs text-gray-400 text-center">
              © 2024 PayWallet Lite
            </p>
          </div>
        </div>
      </aside>
      
      {sidebarOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={toggleSidebar}
        />
      )}
    </>
  );
};
