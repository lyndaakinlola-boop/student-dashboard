import React, { useEffect, useState } from 'react';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  BookOpen,
  ClipboardList,
  CreditCard,
  FileSpreadsheet,
  HelpCircle,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  User,
  Users,
  X,
} from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { usePortal } from '../context/PortalContext';
import { getOwnStudentProfile } from '../lib/api';
import type { StudentRecord } from '../types/portal';

const SIDEBAR_LINKS = [
  { to: '/portal', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/portal/profile', label: 'My Profile', icon: User },
  { to: '/portal/course-registration', label: 'Course Registration', icon: ClipboardList },
  { to: '/portal/my-courses', label: 'My Courses', icon: BookOpen },
  { to: '/portal/results', label: 'Check Results', icon: FileSpreadsheet },
  { to: '/portal/fees', label: 'School Fees', icon: Receipt },
  { to: '/portal/payments', label: 'Payments', icon: CreditCard },
  { to: '/portal/payment-history', label: 'Payment History', icon: History },
  { to: '/portal/leadership', label: 'Student Leadership', icon: Users },
  { to: '/portal/announcements', label: 'Announcements', icon: Bell },
  { to: '/portal/support', label: 'Help and Support', icon: HelpCircle },
];

export const StudentPortalLayout: React.FC = () => {
  const { session, authLoading, logout } = usePortal();
  const navigate = useNavigate();
  const [student, setStudent] = useState<StudentRecord | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);

  const loadStudent = () => {
    if (!session || session.role_code !== 'student') return;
    setLoadingProfile(true);
    getOwnStudentProfile(session.id)
      .then(setStudent)
      .finally(() => setLoadingProfile(false));
  };

  useEffect(() => {
    loadStudent();
  }, [session?.id]);

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F5F7FB] text-sm text-slate-500">
        Verifying student session...
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (session.role_code !== 'student') {
    return <Navigate to="/admin" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-[82vh] bg-[#F5F7FB]">
      {/* Mobile Subbar */}
      <div className="no-print flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#174A8B]">Student Portal</p>
          <p className="text-sm font-semibold text-[#0B1D3A]">{session.full_name}</p>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenu((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#0B1D3A]"
        >
          {mobileMenu ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          <span>Portal Menu</span>
        </button>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
        {/* Sidebar */}
        <aside
          className={`no-print w-full shrink-0 lg:block lg:w-64 ${
            mobileMenu ? 'block' : 'hidden'
          }`}
        >
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                {student?.avatar_url ? (
                  <img
                    src={student.avatar_url}
                    alt={student.full_name}
                    className="h-11 w-11 rounded-full border border-[#C9A85C] object-cover"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0B1D3A] font-serif text-base font-bold text-[#C9A85C]">
                    {session.full_name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#0B1D3A]">{session.full_name}</p>
                  <p className="truncate text-[11px] font-medium text-[#174A8B]">
                    {student?.student_number || 'ID Pending Approval'}
                  </p>
                </div>
              </div>
              {student && (
                <div className="mt-3">
                  <StatusBadge status={student.approval_status} />
                </div>
              )}
            </div>

            <nav className="mt-3 space-y-1" aria-label="Student Dashboard Navigation">
              {SIDEBAR_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenu(false)}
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
                <span>Logout</span>
              </button>
            </nav>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="min-w-0 flex-1 space-y-5">
          {!loadingProfile && student && student.approval_status !== 'approved' && (
            <div className="no-print flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <p className="font-bold">
                  Admission Status: {student.approval_status.toUpperCase()}
                </p>
                <p className="mt-0.5 leading-relaxed">
                  {student.approval_status === 'pending'
                    ? 'Your registration is awaiting administrator review. Course registration and fee payment actions are locked until your account is approved and assigned a Student ID.'
                    : `Your account status is ${student.approval_status}. ${
                        student.approval_notes || 'Please contact the academic office.'
                      }`}
                </p>
              </div>
            </div>
          )}

          <Outlet context={{ student, loadingProfile, refreshStudent: loadStudent }} />
        </div>
      </div>
    </div>
  );
};
