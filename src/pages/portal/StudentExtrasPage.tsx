import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, HelpCircle, Mail, Phone } from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { getAnnouncements } from '../../lib/api';
import { formatDate } from '../../lib/format';
import type { Announcement } from '../../types/portal';

export const StudentAnnouncementsPage: React.FC = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    getAnnouncements(false).then(setAnnouncements);
  }, []);

  return (
    <div className="animate-fade-in rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
        <Bell className="h-5 w-5 text-[#C9A85C]" />
        <h1 className="font-serif text-3xl font-bold text-[#0B1D3A]">
          Institutional Announcements
        </h1>
      </div>

      <div className="mt-5 space-y-4">
        {announcements.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">No announcements published yet.</p>
        ) : (
          announcements.map((a) => (
            <article key={a.id} className="rounded-xl border border-slate-200 bg-[#F5F7FB] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded bg-[#0B1D3A] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C9A85C]">
                  {a.category}
                </span>
                <div className="flex items-center gap-2">
                  {a.is_important && (
                    <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                      Important Notice
                    </span>
                  )}
                  <span className="text-xs text-slate-500">{formatDate(a.published_at)}</span>
                </div>
              </div>
              <h2 className="mt-2 font-serif text-xl font-bold text-[#0B1D3A]">{a.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#202B3C]/80">{a.content}</p>
            </article>
          ))
        )}
      </div>
    </div>
  );
};

export const StudentSupportPage: React.FC = () => {
  const { settings } = usePortal();

  return (
    <div className="animate-fade-in rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
        <HelpCircle className="h-5 w-5 text-[#174A8B]" />
        <h1 className="font-serif text-3xl font-bold text-[#0B1D3A]">Help &amp; Support</h1>
      </div>

      <p className="text-sm text-[#202B3C]/80">
        Need assistance with registration approval, course unit limits, result publication, or fee
        verification? Reach out to our official support desk.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-[#F5F7FB] p-4 text-sm">
          <p className="flex items-center gap-2 font-bold text-[#0B1D3A]">
            <Mail className="h-4 w-4 text-[#174A8B]" />
            <span>Official Email</span>
          </p>
          <p className="mt-1 text-xs text-[#202B3C]/80">{settings.official_email}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-[#F5F7FB] p-4 text-sm">
          <p className="flex items-center gap-2 font-bold text-[#0B1D3A]">
            <Phone className="h-4 w-4 text-[#174A8B]" />
            <span>Support Desk Phone</span>
          </p>
          <p className="mt-1 text-xs text-[#202B3C]/80">
            {settings.official_phone} ({settings.support_hours})
          </p>
        </div>
      </div>

      <Link
        to="/contact"
        className="inline-block rounded-md bg-[#0B1D3A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#174A8B]"
      >
        Open Support Enquiry Form →
      </Link>
    </div>
  );
};
