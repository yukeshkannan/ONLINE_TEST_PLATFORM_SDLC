import React from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();

  const getInitials = (name) => {
    if (!name) return 'S';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <nav className="sticky top-0 z-50 h-14 w-full px-4 sm:px-6 flex items-center justify-between border-b border-slate-200 bg-white">
      <div className="flex items-center gap-3">
        <img
          src="/logo.png"
          alt="SDLC Assessment Portal"
          className="h-8 sm:h-9 w-auto object-contain"
        />
      </div>

      {user && (() => {
        const isInst =
          user?.studentType === 'institute' ||
          user?.portalType === 'sdlc' ||
          Boolean(user?.enrollmentId);
        const identifier = isInst
          ? user.enrollmentId || user.email
          : user.rollNumber || user.email;

        return (
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80">
              <div
                className={`h-7 w-7 rounded-md border flex items-center justify-center text-[11px] font-semibold font-mono shrink-0 ${
                  isInst
                    ? 'bg-amber-50 border-amber-200 text-amber-800'
                    : 'bg-[#eff6ff] border-[#004f90]/20 text-[#004f90]'
                }`}
              >
                {getInitials(user.name)}
              </div>

              <div className="text-left hidden sm:block leading-tight">
                <p className="text-xs font-semibold text-slate-900 truncate max-w-[160px]">
                  {user.name}
                </p>
                <p className="text-[11px] text-slate-500 font-mono truncate max-w-[160px]">
                  {identifier}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-600 hover:text-red-600 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        );
      })()}
    </nav>
  );
};

export default Navbar;
