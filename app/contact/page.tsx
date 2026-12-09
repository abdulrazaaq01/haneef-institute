import { SITE_CONFIG } from '@/lib/constants';

export default function ContactPage() {
  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
        
        {/* Banner */}
        <div className="bg-[#661275] text-white p-8 sm:p-10 rounded-3xl shadow-xl text-center space-y-2">
          <span className="inline-block px-3 py-1 bg-[#d4aa04] text-[#661275] text-xs font-bold rounded-full uppercase tracking-wider">
            Helpdesk & Support
          </span>
          <h1 className="text-3xl font-bold">Contact Administration</h1>
          <p className="text-purple-200 text-sm">
            Reach out via our official communication channels for inquiries, admissions, or technical assistance.
          </p>
        </div>

        {/* Contact Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <a
            href={SITE_CONFIG.contact.whatsapp}
            target="_blank"
            rel="noreferrer"
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition flex items-center space-x-4 group"
          >
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center text-2xl font-bold group-hover:scale-105 transition-transform">
              💬
            </div>
            <div>
              <h2 className="font-bold text-[#661275]">WhatsApp Direct</h2>
              <p className="text-xs text-gray-500 mt-0.5">Quick responses for admissions & support</p>
              <span className="text-xs font-bold text-[#d4aa04] mt-2 block">Chat now →</span>
            </div>
          </a>

          <a
            href={`tel:${SITE_CONFIG.contact.phoneFormatted}`}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition flex items-center space-x-4 group"
          >
            <div className="w-12 h-12 bg-purple-50 text-[#661275] rounded-xl flex items-center justify-center text-2xl font-bold group-hover:scale-105 transition-transform">
              📞
            </div>
            <div>
              <h2 className="font-bold text-[#661275]">Direct Phone Line</h2>
              <p className="text-xs text-gray-500 mt-0.5">{SITE_CONFIG.contact.phone}</p>
              <span className="text-xs font-bold text-[#d4aa04] mt-2 block">Call direct →</span>
            </div>
          </a>

          <a
            href={SITE_CONFIG.contact.telegram}
            target="_blank"
            rel="noreferrer"
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition flex items-center space-x-4 group"
          >
            <div className="w-12 h-12 bg-sky-50 text-sky-600 rounded-xl flex items-center justify-center text-2xl font-bold group-hover:scale-105 transition-transform">
              📢
            </div>
            <div>
              <h2 className="font-bold text-[#661275]">Telegram Channel</h2>
              <p className="text-xs text-gray-500 mt-0.5">Official announcements & community</p>
              <span className="text-xs font-bold text-[#d4aa04] mt-2 block">Join channel →</span>
            </div>
          </a>

          <a
            href={SITE_CONFIG.contact.instagram}
            target="_blank"
            rel="noreferrer"
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition flex items-center space-x-4 group"
          >
            <div className="w-12 h-12 bg-pink-50 text-pink-600 rounded-xl flex items-center justify-center text-2xl font-bold group-hover:scale-105 transition-transform">
              📸
            </div>
            <div>
              <h2 className="font-bold text-[#661275]">Instagram Page</h2>
              <p className="text-xs text-gray-500 mt-0.5">Follow updates and media</p>
              <span className="text-xs font-bold text-[#d4aa04] mt-2 block">Visit page →</span>
            </div>
          </a>

        </div>

      </div>
    </div>
  );
}