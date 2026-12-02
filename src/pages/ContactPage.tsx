import React, { useState } from 'react';
import { CheckCircle2, Clock, HelpCircle, Mail, MapPin, Phone, Send } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { useToast } from '../context/ToastContext';
import { submitContactEnquiry } from '../lib/api';

const FAQS = [
  {
    q: 'How long does student registration approval take?',
    a: 'Once you register your account, an authorised academic administrator reviews and approves your admission details and assigns your official Student ID.',
  },
  {
    q: 'When do examination results become visible?',
    a: 'Results only appear in your Check Results section after they have been uploaded, verified, and officially published by the academic administration.',
  },
  {
    q: 'How are school fee payments verified?',
    a: 'Every payment record starts as pending until verified by the payment gateway (Paystack/Flutterwave) through our backend verification endpoint or by the Bursary/Finance Office.',
  },
  {
    q: 'Can I modify my programme or Student ID myself?',
    a: 'No. For academic integrity, students can update permitted contact details and profile photographs, while official academic records can only be updated by authorised administrators.',
  },
];

export const ContactPage: React.FC = () => {
  const { settings } = usePortal();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await submitContactEnquiry(form);
      setSubmitted(true);
      setForm({ full_name: '', email: '', phone: '', subject: '', message: '' });
      showToast('Your enquiry has been recorded.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to send enquiry.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-fade-in bg-[#F5F7FB]">
      <section className="bg-[#0B1D3A] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C9A85C]">
            Student Support Desk
          </span>
          <h1 className="mt-2 font-serif text-4xl font-bold sm:text-5xl">Contact &amp; Support</h1>
          <p className="mt-3 max-w-2xl text-sm text-white/80 sm:text-base">
            Reach out to academic records, admissions, or bursary support. Every enquiry is stored
            for administrative review.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Official Contact Info */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-slate-200 bg-white p-7 shadow-xs space-y-5">
              <h2 className="font-serif text-2xl font-bold text-[#0B1D3A]">
                Official Support Channels
              </h2>
              <div className="space-y-4 text-sm text-[#202B3C]/80">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#174A8B]" />
                  <div>
                    <p className="text-xs font-bold uppercase text-[#174A8B]">Official Email</p>
                    <p className="break-all">{settings.official_email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#174A8B]" />
                  <div>
                    <p className="text-xs font-bold uppercase text-[#174A8B]">Phone Number</p>
                    <p>{settings.official_phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#174A8B]" />
                  <div>
                    <p className="text-xs font-bold uppercase text-[#174A8B]">Address</p>
                    <p>{settings.institution_address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#174A8B]" />
                  <div>
                    <p className="text-xs font-bold uppercase text-[#174A8B]">Support Hours</p>
                    <p>{settings.support_hours}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* FAQs */}
            <div className="rounded-xl border border-slate-200 bg-white p-7 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-[#0B1D3A]">
                <HelpCircle className="h-5 w-5 text-[#174A8B]" />
                <h2 className="font-serif text-2xl font-bold">Frequently Asked Questions</h2>
              </div>
              <div className="space-y-3">
                {FAQS.map((f) => (
                  <details
                    key={f.q}
                    className="rounded-lg border border-slate-200 bg-[#F5F7FB] p-3.5 text-sm"
                  >
                    <summary className="cursor-pointer font-semibold text-[#0B1D3A]">
                      {f.q}
                    </summary>
                    <p className="mt-2 text-xs leading-relaxed text-[#202B3C]/80">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-white p-7 shadow-xs sm:p-9">
              <h2 className="font-serif text-3xl font-bold text-[#0B1D3A]">Submit an Enquiry</h2>
              <p className="mt-1.5 text-sm text-[#202B3C]/70">
                Messages are logged directly in the portal database for our administrative team.
              </p>

              {submitted ? (
                <div className="mt-8 rounded-xl border border-[#C9A85C] bg-[#F5F7FB] p-8 text-center">
                  <CheckCircle2 className="mx-auto h-11 w-11 text-[#174A8B]" />
                  <h3 className="mt-3 font-serif text-2xl font-bold text-[#0B1D3A]">
                    Enquiry Submitted Successfully
                  </h3>
                  <p className="mt-2 text-sm text-[#202B3C]/75">
                    Thank you for contacting {settings.institution_name}. An administrator will
                    review your enquiry shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-5 rounded-md bg-[#0B1D3A] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#174A8B]"
                  >
                    Send Another Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  {error && (
                    <div className="rounded-md border border-red-300 bg-red-50 px-4 py-3 text-xs font-medium text-red-800">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.full_name}
                        onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                        Subject *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0B1D3A]">
                      Message *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#174A8B] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-md bg-[#0B1D3A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#174A8B] disabled:opacity-60"
                  >
                    <Send className="h-4 w-4 text-[#C9A85C]" />
                    <span>{submitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
