import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Lock, Mail, UtensilsCrossed, Settings, UserCircle, ChefHat } from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { error, success } = useToast();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      error('Please enter both email and password');
      return;
    }

    try {
      setLoading(true);
      await login(email, password);
      success('Successfully logged in!');
      // Redirection handled by App.tsx or ProtectedRoute, but we can force redirect here
      // However the context will update and ProtectedRoutes/Root catch-all will redirect
      navigate('/');
    } catch (err: any) {
      error(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: 'admin' | 'waiter' | 'kitchen') => {
    setEmail(`${role}@demo.com`);
    setPassword('Demo123!');
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 absolute inset-0 z-50">
      
      {/* Decorative background element */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] bg-brand-500/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[10%] -left-[10%] w-[40%] h-[40%] bg-orange-500/10 blur-[120px] rounded-full"></div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center animate-fade-in">
          <div className="w-16 h-16 bg-brand-500 rounded-2xl flex items-center justify-center text-white shadow-[0_0_40px_rgba(249,115,22,0.4)]">
            <UtensilsCrossed size={32} />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-white tracking-tight animate-slide-up">
          RestaurantOS
        </h2>
        <p className="mt-2 text-center text-sm text-gray-400 max-w-sm mx-auto animate-slide-up" style={{ animationDelay: '0.1s' }}>
          Welcome back to the unified restaurant management portal. Sign in to your account.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="bg-gray-900/80 backdrop-blur-xl py-8 px-4 shadow-2xl border border-gray-800 sm:rounded-3xl sm:px-10">
          
          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label htmlFor="email" className="label text-gray-300">
                Email address
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input pl-10 bg-gray-950/50"
                  placeholder="admin@demo.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label text-gray-300">
                Password
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pl-10 bg-gray-950/50"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center btn-primary py-3 text-lg relative overflow-hidden group"
              >
                <div className="absolute inset-0 w-full h-full bg-white/20 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300 ease-out"></div>
                <span className="relative font-bold">
                  {loading ? 'Signing in...' : 'Sign in'}
                </span>
              </button>
            </div>
          </form>

          <div className="mt-8">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-800" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-900 text-gray-500 font-medium">Demo Accounts</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <button onClick={() => fillDemo('admin')} type="button" className="btn-secondary justify-center text-xs py-2 px-0 flex-col gap-1 items-center bg-gray-950 hover:bg-gray-800">
                <Settings size={16} className="text-brand-400" />
                <span>Admin</span>
              </button>
              <button onClick={() => fillDemo('waiter')} type="button" className="btn-secondary justify-center text-xs py-2 px-0 flex-col gap-1 items-center bg-gray-950 hover:bg-gray-800">
                <UserCircle size={16} className="text-blue-400" />
                <span>Waiter</span>
              </button>
              <button onClick={() => fillDemo('kitchen')} type="button" className="btn-secondary justify-center text-xs py-2 px-0 flex-col gap-1 items-center bg-gray-950 hover:bg-gray-800">
                <ChefHat size={16} className="text-emerald-400" />
                <span>Kitchen</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
