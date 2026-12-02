import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { AcademicCrestLogo } from './AcademicCrestLogo';

export const Footer: React.FC = () => {
  const { settings } = usePortal();

  return (
    <footer className="no-print border-t-2 border-[#C9A85C]/40 bg-[#0B1D3A] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <AcademicCrestLogo variant="light" size="lg" />
            <p className="text-sm leading-relaxed text-white/75">
              Official academic portal for student registration, course management, examination
              results, fee payments, and Students&apos; Union engagement.
            </p>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-[#C9A85C]">Academic Portal</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/register" className="hover:text-[#C9A85C] transition">
                  Student Registration
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#C9A85C] transition">
                  Student Login
                </Link>
              </li>
              <li>
                <Link to="/portal/course-registration" className="hover:text-[#C9A85C] transition">
                  Course Registration
                </Link>
              </li>
              <li>
                <Link to="/portal/results" className="hover:text-[#C9A85C] transition">
                  Check Results
                </Link>
              </li>
              <li>
                <Link to="/portal/payments" className="hover:text-[#C9A85C] transition">
                  School Fees &amp; Payments
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-[#C9A85C]">Institution</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/about" className="hover:text-[#C9A85C] transition">
                  About FREE JMI – CJMRC
                </Link>
              </li>
              <li>
                <Link to="/courses" className="hover:text-[#C9A85C] transition">
                  Programmes, Courses &amp; Fees
                </Link>
              </li>
              <li>
                <Link to="/leadership" className="hover:text-[#C9A85C] transition">
                  Student Leadership &amp; Union
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C9A85C] transition">
                  Contact &amp; Support
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/login"
                  className="inline-flex items-center gap-1.5 text-white/70 hover:text-[#C9A85C] transition"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C9A85C]" />
                  <span>Administrator Portal</span>
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif text-lg font-semibold text-[#C9A85C]">Contact Office</h3>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A85C]" />
                <span>{settings.institution_address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A85C]" />
                <span>{settings.official_phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A85C]" />
                <span className="break-all">{settings.official_email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C9A85C]" />
                <span>{settings.support_hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.portal_title}. All rights reserved.
          </p>
          <p>Academic records and fee schedules are governed by institutional administration.</p>
        </div>
      </div>
    </footer>
  );
};
