import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Map,
  Compass,
  CreditCard,
  CheckSquare,
  Plus,
  Sun,
  X,
  LogIn,
  LogOut
} from 'lucide-react';

interface SidebarProps {
  onOpenNewTripModal: () => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onOpenNewTripModal,
  isMobileOpen,
  setIsMobileOpen,
}) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: 'Home', icon: LayoutDashboard },
    { to: '/mytrip', label: 'My Trips', icon: Map },
    { to: '/budget', label: 'Presupuesto', icon: CreditCard },
    { to: '/explore', label: 'Explorar', icon: Compass },
    { to: '/packing', label: 'Lista Equipaje', icon: CheckSquare },
  ];

  const avatarUrl =
    user?.user_metadata?.avatar_url ||
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80';
  const userName =
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'Alex Rivera';

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden backdrop-blur-xs"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 py-8 px-4 bg-[#f5f3ef] shadow-[0px_4px_20px_rgba(93,64,55,0.08)] rounded-r-2xl z-50 flex flex-col justify-between transition-transform duration-300 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Header & Logo */}
          <div className="flex items-center justify-between mb-8 px-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#93c572] rounded-full flex items-center justify-center shadow-xs">
                <Sun className="w-6 h-6 text-[#27520b]" />
              </div>
              <div>
                <h1 className="font-display text-2xl text-[#3d6922] font-bold leading-tight">
                  VacaVibes
                </h1>
                <p className="text-[11px] font-semibold text-[#77574d] uppercase tracking-wider">
                  Visual Planner
                </p>
              </div>
            </div>
            {/* Close Mobile Button */}
            <button
              onClick={() => setIsMobileOpen(false)}
              className="md:hidden p-1.5 rounded-full hover:bg-black/5 text-[#42493c]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setIsMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3.5 px-4 py-3 rounded-full text-sm font-semibold transition-all duration-200 ${
                      isActive
                        ? 'bg-[#eae8e4] text-[#3d6922] border-r-4 border-[#3d6922] font-bold shadow-xs scale-[1.01]'
                        : 'text-[#42493c] hover:bg-[#eae8e4]/60 hover:scale-[1.01]'
                    }`
                  }
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Action Button & User Badge */}
        <div className="pt-6 border-t border-[#c2c9b8]/30 space-y-4">
          <button
            onClick={() => {
              setIsMobileOpen(false);
              onOpenNewTripModal();
            }}
            className="w-full py-3.5 px-5 bg-[#93c572] hover:bg-[#82b461] text-[#27520b] rounded-full font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-95 cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>Nuevo Viaje</span>
          </button>

          {/* User Profile Card / Login Button */}
          {user ? (
            <div className="flex items-center justify-between p-2.5 bg-[#eae8e4]/50 rounded-full border border-[#c2c9b8]/40">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <img
                  src={avatarUrl}
                  alt={userName}
                  className="w-9 h-9 rounded-full object-cover shadow-xs border-2 border-white shrink-0"
                />
                <div className="overflow-hidden pr-1">
                  <p className="text-xs font-bold text-[#1b1c1a] truncate">{userName}</p>
                  <p className="text-[10px] text-[#77574d] font-semibold truncate">
                    {user.email}
                  </p>
                </div>
              </div>
              <button
                onClick={() => signOut()}
                title="Cerrar Sesión"
                className="p-1.5 rounded-full hover:bg-red-50 text-[#77574d] hover:text-red-600 transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setIsMobileOpen(false);
                navigate('/login');
              }}
              className="w-full py-3 px-4 bg-white hover:bg-[#eae8e4] text-[#3d6922] border border-[#c2c9b8]/50 rounded-full font-bold text-xs transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Iniciar Sesión / Registro</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
