import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { API_BASE } from '../lib/api';

export const ContactPage: React.FC<{ bootstrap: any }> = ({ bootstrap }) => {
  const [searchParams] = useSearchParams();
  const services: any[] = bootstrap?.services || [];
  const company = bootstrap?.settings?.company_info || {};
  const preProduct = searchParams.get('product');
  const preProject = searchParams.get('project');

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    service: preProduct
      ? `Product Demo: ${preProduct}`
      : preProject
      ? `Similar to: ${preProject}`
      : services[0]?.name || 'Custom Software Development',
    budget: '',
    message: '',
    enquiryType: preProduct ? 'demo' : preProject ? 'project' : 'general',
    preferredDate: '',
    preferredTime: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [resultMsg, setResultMsg] = useState('');
  const [whatsappUrls, setWhatsappUrls] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');
    setFieldErrors({});
    setResultMsg('');

    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          relatedSlug: preProduct || preProject || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatus('error');
        setFieldErrors(json.fields || {});
        setResultMsg(json.error || 'Please check the form and try again.');
        return;
      }
      setStatus('success');
      setResultMsg(json.message || 'Enquiry submitted successfully.');
      setWhatsappUrls(json.whatsappUrls || []);
    } catch {
      setStatus('error');
      setResultMsg('Network error submitting enquiry. Please try again.');
    }
  };

  return (
    <div className="bg-[#F4F7F3] text-[#172524] min-h-screen">
      <section className="bg-[#040C0D] text-white py-10 lg:py-14 border-b border-[#00A99D]/20">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 space-y-3">
          <p className="font-mono zentro-eyebrow text-[#00A99D]">
            CONTACT & BUSINESS ENQUIRY CENTRE
          </p>
          <h1 className="zentro-page-heading">Have a project in mind?</h1>
          <p className="text-[#9FAEAD] zentro-body">
            Share your requirements or schedule a walkthrough of ZENTRO BUILDMART or ZENTRO FITNESS.
          </p>
        </div>
      </section>

      <section className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Direct Contact Details */}
        <div className="lg:col-span-4 space-y-6">
          <div className="rounded-2xl bg-white border border-[#D6E6E4] p-6 space-y-5">
            <h2 className="text-lg font-bold">Direct Channels</h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#087F7B] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-mono text-[#778581]">EMAIL</div>
                  <a href="mailto:zentronetworks@gmail.com" className="font-semibold hover:text-[#087F7B]">
                    {company.contact?.email || 'zentronetworks@gmail.com'}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#087F7B] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-mono text-[#778581]">PHONE & WHATSAPP</div>
                  <a href="tel:+916381337271" className="font-semibold hover:text-[#087F7B]">
                    {company.contact?.phone || '+91 63813 37271'}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#087F7B] shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-mono text-[#778581]">LOCATION</div>
                  <div className="font-semibold">{company.contact?.location || 'Tamil Nadu, India'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 7-Field Enquiry Form */}
        <div className="lg:col-span-8">
          <form onSubmit={handleSubmit} className="rounded-2xl bg-white border border-[#D6E6E4] p-6 sm:p-8 space-y-5">
            {status === 'success' && (
              <div className="rounded-xl bg-[#E6F6EC] border border-[#006E2D]/30 p-4 text-[#003914] space-y-3">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <CheckCircle2 className="w-5 h-5 text-[#006E2D]" />
                  <span>{resultMsg}</span>
                </div>
                {whatsappUrls.length > 0 && (
                  <a
                    href={whatsappUrls[0]}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#006E2D] text-white text-xs font-semibold"
                  >
                    <MessageCircle className="w-4 h-4" /> Continue on WhatsApp
                  </a>
                )}
              </div>
            )}

            {status === 'error' && resultMsg && (
              <div className="rounded-xl bg-[#FFEDEA] border border-[#BA1A1A]/30 p-4 text-[#690005] text-sm font-medium">
                {resultMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D6E6E4] text-sm focus:outline-none focus:border-[#087F7B]"
                  placeholder="Your name"
                />
                {fieldErrors.name && <p className="text-xs text-[#BA1A1A] mt-1">{fieldErrors.name}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Email Address *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D6E6E4] text-sm focus:outline-none focus:border-[#087F7B]"
                  placeholder="you@company.com"
                />
                {fieldErrors.email && <p className="text-xs text-[#BA1A1A] mt-1">{fieldErrors.email}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Phone / WhatsApp</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D6E6E4] text-sm focus:outline-none focus:border-[#087F7B]"
                  placeholder="+91 ..."
                />
                {fieldErrors.phone && <p className="text-xs text-[#BA1A1A] mt-1">{fieldErrors.phone}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Company / Organization</label>
                <input
                  type="text"
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D6E6E4] text-sm focus:outline-none focus:border-[#087F7B]"
                  placeholder="Company name"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Service or Product *</label>
                <select
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D6E6E4] text-sm bg-white focus:outline-none focus:border-[#087F7B]"
                >
                  <option value="Product Demo: ZENTRO BUILDMART">Product Demo: ZENTRO BUILDMART</option>
                  <option value="Product Demo: ZENTRO FITNESS">Product Demo: ZENTRO FITNESS</option>
                  {services.map((s) => (
                    <option key={s.slug} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Estimated Budget</label>
                <input
                  type="text"
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#D6E6E4] text-sm focus:outline-none focus:border-[#087F7B]"
                  placeholder="e.g. ₹1L – ₹5L or Flexible"
                />
              </div>
            </div>

            {form.enquiryType === 'demo' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F4F7F3] border border-[#D6E6E4]">
                <div>
                  <label className="block text-xs font-semibold mb-1">Preferred Demo Date (Request)</label>
                  <input
                    type="date"
                    value={form.preferredDate}
                    onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D6E6E4] text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Preferred Time</label>
                  <input
                    type="time"
                    value={form.preferredTime}
                    onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#D6E6E4] text-sm bg-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1.5">Project Details * (min 20 characters)</label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#D6E6E4] text-sm focus:outline-none focus:border-[#087F7B]"
                placeholder="Tell us about your goals, timeline, and workflows..."
              />
              {fieldErrors.message && <p className="text-xs text-[#BA1A1A] mt-1">{fieldErrors.message}</p>}
            </div>

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#087F7B] hover:bg-[#00A99D] text-white font-semibold text-sm disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {status === 'submitting' ? 'Sending Enquiry...' : 'Send Enquiry'}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
};
