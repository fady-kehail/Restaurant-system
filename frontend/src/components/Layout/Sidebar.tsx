import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Home, Users, Utensils, LayoutDashboard,
  ChefHat, ClipboardList, LogOut, Info
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();

  const getLinks = () => {
    switch (user?.role) {
      case 'ADMIN':
        return [
          { to: '/admin', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
          { to: '/admin/menu', icon: <Utensils size={20} />, label: 'Menu Items' },
          { to: '/admin/tables', icon: <Info size={20} />, label: 'Tables' },
          { to: '/admin/users', icon: <Users size={20} />, label: 'Staff' },
        ];
      case 'WAITER':
        return [
          { to: '/waiter', icon: <Home size={20} />, label: 'Home' },
          { to: '/waiter/tables', icon: <ClipboardList size={20} />, label: 'Active Orders' },
        ];
      case 'KITCHEN':
        return [
          { to: '/kitchen', icon: <ChefHat size={20} />, label: 'Kitchen Screen' },
        ];
      default:
        return [];
    }
  };

  const roleText = user?.role === 'ADMIN' ? 'Admin' : user?.role === 'WAITER' ? 'Waiter' : 'Kitchen';

  return (
    <aside className="w-64 bg-gray-950 border-r border-gray-800 flex flex-col h-screen fixed top-0 left-0">
      <div className="p-6 flex items-center gap-3 border-b border-gray-800">
        <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-brand-500/20">
          R
        </div>
        <div>
          <h1 className="text-xl font-bold text-white leading-tight">RestoOS</h1>
          <p className="text-xs text-brand-400 font-medium tracking-wide uppercase">{roleText} Portal</p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-8 space-y-2 overflow-y-auto">
        {getLinks().map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-brand-500/10 text-brand-400 font-medium'
                  : 'text-gray-400 hover:bg-gray-900 hover:text-gray-200'
              }`
            }
          >
            {React.isValidElement(link.icon) && React.cloneElement(link.icon as React.ReactElement<any>, {
              className: "transition-colors duration-200",
            })}
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-800">
        <button
          onClick={logout}
          className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition-all duration-200 text-sm font-semibold"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </aside>
  );
};
