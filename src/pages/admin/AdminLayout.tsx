import React, { useState } from 'react';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Building2,
  CreditCard,
  FileSpreadsheet,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import type { RoleCode } from '../../types/portal';

interface AdminNavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  allowedRoles: RoleCode[];
  end?: boolean;
}

const ALL_ADMINS: RoleCode[] = ['super_admin', 'academic_admin', 'finance_admin', 'content_admin'];

const ADMIN_NAV: AdminNavItem[] = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, allowedRoles: ALL_ADMINS, end: true },
  {
    to: '/admin/students',
    label: 'Students & Approvals',
    icon: Users,
    allowedRoles: ['super_admin', 'academic_admin'],
  },
  {
    to: '/admin/academics',
    label: 'Sessions, Depts & Courses',
    icon: Building2,
    allowedRoles: ['super_admin', 'academic_admin'],
  },
  {
    to: '/admin/results',
    label: 'Results Management',
    icon: FileSpreadsheet,
    allowedRoles: ['super_admin', 'academic_admin'],
  },
  {
    to: '/admin/finance',
    label: 'Fees & Payments',
    icon: CreditCard,
    allowedRoles: ['super_admin', 'finance_admin'],
  },
  {
    to: '/admin/leadership',
    label: 'Student Leadership',
    icon: BookOpen,
    allowedRoles: ['super_admin', 'content_admin'],
  },
  {
    to: '/admin/announcements',
    label: 'Announcements',
    icon: Bell,
    allowedRoles: ['super_admin', 'content_admin'],
  },
  {
    to: '/admin/enquiries',
    label: 'Contact Enquiries',
    icon: MessageSquare,
    allowedRoles: ['super_admin', 'content_admin'],
  },
  {
    to: '/admin/settings',
    label: 'Institution Settings',
    icon: Settings,
    allowedRoles: ['super_admin', 'content_admin'],
  },
  {
    to: '/admin/audit-logs',
    label: 'Audit Trail',
    icon: History,
    allowedRoles: ALL_ADMINS,
  },
];

export const AdminLayout: React.FC = () => {
  const { session, authLoading, logout } = usePortal();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F5F7FB] text-sm text-slate-500">
        Verifying administrator privileges...
      </div>
    );
  }

  if (!session || session.role_code === 'student') {
    return <Navigate to="/admin/login" replace />;
  }

  const permittedNav = ADMIN_NAV.filter((item) => item.allowedRoles.includes(session.role_code));

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-[82vh] bg-[#F5F7FB]">
      <div className="no-print flex items-center justify-between border-b border-slate-200 bg-[#0B1D3A] px-4 py-3 text-white lg:hidden">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#C9A85C]" />
          <span className="text-xs font-bold uppercase tracking-wider">Admin Console</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded border border-white/25 px-3 py-1.5 text-xs font-semibold"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          <span>Menu</span>
        </button>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        <aside className={`no-print w-full shrink-0 lg:block lg:w-64 ${mobileOpen ? 'block' : 'hidden'}`}>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2 text-[#174A8B]">
                <ShieldCheck className="h-4 w-4 text-[#C9A85C]" />
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {session.role_code.replace('_', ' ')}
                </span>
              </div>
              <p className="mt-1 truncate text-sm font-bold text-[#0B1D3A]">{session.full_name}</p>
              <p className="truncate text-[11px] text-slate-500">{session.email}</p>
            </div>

            <nav className="mt-3 space-y-1" aria-label="Administrator Navigation">
              {permittedNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold transition ${
                        isActive
                          ? 'bg-[#0B1D3A] text-[#C9A85C]'
                          : 'text-[#202B3C]/80 hover:bg-[#F5F7FB] hover:text-[#0B1D3A]'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}

              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 flex w-full items-center gap-2.5 rounded-md border-t border-slate-100 px-3 pt-3 pb-2 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </nav>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
