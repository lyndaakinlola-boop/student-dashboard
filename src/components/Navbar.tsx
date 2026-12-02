import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LayoutDashboard, LogIn, Menu, UserPlus, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { AcademicCrestLogo } from './AcademicCrestLogo';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/courses', label: 'Courses' },
  { to: '/leadership', label: 'Student Leadership' },
  { to: '/portal', label: 'Student Portal' },
  { to: '/contact', label: 'Contact Us' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { session } = usePortal();

  const isAdmin = session && session.role_code !== 'student';

  return (
    <header className="no-print sticky top-0 z-50 border-b border-[#C9A85C]/25 bg-[#0B1D3A]/95 text-white backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" onClick={() => setMobileOpen(false)} aria-label="FREE JMI – CJMRC Home">
          <AcademicCrestLogo variant="light" size="md" />
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `border-b-2 pb-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'border-[#C9A85C] text-[#C9A85C]'
                    : 'border-transparent text-white/85 hover:text-[#C9A85C]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Auth Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {session ? (
            <Link
              to={isAdmin ? '/admin' : '/portal'}
              className="inline-flex items-center gap-2 rounded-md bg-[#C9A85C] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#0B1D3A] transition hover:bg-[#d8bc77]"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>{isAdmin ? 'Admin Console' : 'My Portal'}</span>
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-md border border-white/25 px-4 py-2 text-xs font-semibold text-white transition hover:border-[#C9A85C] hover:text-[#C9A85C]"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Student Login</span>
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#C9A85C] px-4 py-2 text-xs font-bold text-[#0B1D3A] transition hover:bg-[#d8bc77]"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Register Now</span>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-md border border-white/20 p-2 text-white hover:border-[#C9A85C] lg:hidden"
          aria-label="Toggle Menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0B1D3A] px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-md px-3.5 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-[#174A8B] text-[#C9A85C]' : 'text-white/90 hover:bg-white/10'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-3">
              {session ? (
                <Link
                  to={isAdmin ? '/admin' : '/portal'}
                  onClick={() => setMobileOpen(false)}
                  className="col-span-2 rounded-md bg-[#C9A85C] py-2.5 text-center text-xs font-bold uppercase tracking-wider text-[#0B1D3A]"
                >
                  Open {isAdmin ? 'Admin Console' : 'Student Portal'}
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md border border-white/30 py-2.5 text-center text-xs font-semibold text-white"
                  >
                    Student Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md bg-[#C9A85C] py-2.5 text-center text-xs font-bold text-[#0B1D3A]"
                  >
                    Register Now
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
