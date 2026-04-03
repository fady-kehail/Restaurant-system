import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Bell, UserCircle } from 'lucide-react';

export const Header: React.FC = () => {
  const { user } = useAuth();
  const date = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <header className="h-20 bg-gray-950 border-b border-gray-800 flex items-center justify-between px-8 sticky top-0 z-40 w-full backdrop-blur-md bg-opacity-80">
      <div>
        <h2 className="text-xl font-bold text-white leading-tight">
          Welcome back, {user?.name.split(' ')[0]} 👋
        </h2>
        <p className="text-sm text-gray-400 font-medium">{date}</p>
      </div>

      <div className="flex items-center gap-6">
        <button className="relative p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full transition-all">
          <Bell size={22} />
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-brand-500 rounded-full border-2 border-gray-950 animate-pulse"></span>
        </button>

        <div className="flex items-center gap-3 pl-6 border-l border-gray-800">
          <div className="text-right hidden md:block">
            <p className="text-sm font-semibold text-white leading-tight">{user?.name}</p>
            <p className="text-xs text-brand-400 font-medium tracking-wider uppercase">{user?.role}</p>
          </div>
          <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center border border-gray-700 shadow-inner">
            <UserCircle className="w-6 h-6 text-gray-400" />
          </div>
        </div>
      </div>
    </header>
  );
};
