import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  LogOut,
  Shield,
  ShieldAlert,
  BookOpen
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

const Sidebar = () => {
  const { logout, user } = useAuth();

  const menuItems = [
    { name: 'Overview', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Assessments', path: '/admin/tests', icon: ClipboardList },
    { name: 'Students', path: '/admin/students', icon: Users },
    { name: 'Courses', path: '/admin/courses', icon: BookOpen },
    { name: 'Proctoring', path: '/admin/proctoring', icon: ShieldAlert },
    ...(user?.role === 'admin'
      ? [{ name: 'Users', path: '/admin/users', icon: Shield }]
      : [])
  ];

  const getInitials = (name) => {
    if (!name) return user?.role === 'admin' ? 'AD' : 'TR';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <aside className="w-60 h-screen bg-white border-r border-slate-200 flex flex-col justify-between py-5 font-sans">
      <div>
        {/* Brand */}
        <div className="px-5 mb-6 flex items-center">
          <img
            src="/logo.png"
            alt="SDLC Assessment Portal"
            className="h-9 w-auto object-contain max-w-[165px]"
          />
        </div>

        {/* Navigation */}
        <nav className="px-3 space-y-0.5" aria-label="Admin navigation">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                className={({ isActive }) =>
                  `relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-[#eff6ff] text-[#004f90] font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-[#004f90]"
                      />
                    )}
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#004f90]' : 'text-slate-400'
                      }`}
                    />
                    <span>{item.name}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile & Sign Out */}
      <div className="px-3 pt-4 border-t border-slate-100 space-y-2">
        <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-slate-50 border border-slate-200/80">
          <div className="w-8 h-8 rounded-md bg-white border border-slate-200 text-[#004f90] text-xs font-semibold font-mono flex items-center justify-center shrink-0">
            {getInitials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-900 truncate">
              {user?.name || (user?.role === 'admin' ? 'Administrator' : 'Trainer')}
            </p>
            <p className="text-[11px] text-slate-500 capitalize">
              {user?.role === 'admin' ? 'Admin' : 'Trainer'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
