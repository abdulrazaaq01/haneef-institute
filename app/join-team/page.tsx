'use client';

import { useState } from 'react';
import { SITE_CONFIG } from '@/lib/constants';

export default function JoinTeamPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: 'Writer',
    bio: '',
    portfolioText: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="bg-slate-50 min-h-screen text-gray-800 font-sans py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <span className="inline-block px-4 py-1.5 bg-[#d4aa04] text-[#661275] font-bold text-xs rounded-full uppercase tracking-widest shadow-sm">
            Collaboration & Media
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#661275] tracking-tight">
            Join {SITE_CONFIG.name}'s Team
          </h1>
          <p className="text-gray-600 text-sm sm:text-base max-w-xl mx-auto">
            Are you a writer, poet, photographer, or digital creator? Contribute your skills to support our mission of authentic publishing and outreach.
          </p>
        </div>

        {/* Application Form Card */}
        <div className="bg-white p-8 sm:p-10 rounded-2xl shadow-md border border-gray-100">
          {submitted ? (
            <div className="text-center py-12 space-y-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-3xl mx-auto">
                ✓
              </div>
              <h3 className="text-2xl font-bold text-[#661275]">Application Received!</h3>
              <p className="text-gray-600 text-sm max-w-md mx-auto leading-relaxed">
                Jazakumullahu Khaeran for offering your skills. Our review board will evaluate your portfolio details and reach out via email or WhatsApp shortly.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="e.g. Abdulrazaaq"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#661275] text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#661275] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">WhatsApp / Contact Line</label>
                  <input
                    type="text"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+234..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#661275] text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Preferred Media Track</label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#661275] text-sm bg-white"
                  >
                    <option value="Graphic Designer">Graphic Designer (InDesign / Photoshop / Layouts)</option>
                    <option value="Textual Writer / Poet">Textual Writer / Poet (Articles & Poetry)</option>
                    <option value="Content Publisher">Content Publisher & Manager</option>
                    <option value="Social Media Manager">Social Media Manager</option>
                    <option value="Video Editor">Video Editor (Shorts / Reels / Documentaries)</option>
                    <option value="Photographer / Visual Artist">Photographer / Visual Artist</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Short Bio & Experience</label>
                <textarea
                  name="bio"
                  rows={3}
                  required
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Tell us about your design tools, writing background, or projects..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#661275] text-sm resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">Sample Textwork / Poetry Stanza / Portfolio Link</label>
                <textarea
                  name="portfolioText"
                  rows={4}
                  required
                  value={formData.portfolioText}
                  onChange={handleChange}
                  placeholder="Paste sample work, stanzas, or link to your design portfolio here..."
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#661275] text-sm resize-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-[#661275] hover:bg-[#520e5e] text-white font-bold py-4 rounded-xl shadow-lg transition-all duration-200 text-base"
                >
                  Submit Team Application
                </button>
              </div>

            </form>
          )}
        </div>

      </div>
    </div>
  );
}