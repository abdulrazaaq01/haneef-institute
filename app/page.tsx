'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/constants';

export default function Home() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
    }
  };

  const galleryImages = [
    {
      id: 'gal-1',
      title: 'Haneef Tech & Innovation Worshops',
      subtitle: 'Introducing world-leading and market demand tech skills to our society',
      image: '/techwork.JPG',
      bgGradient: 'from-purple-950/90 via-purple-900/50 to-transparent',
    },
    {
      id: 'gal-2',
      title: 'Advanced Study Circles',
      subtitle: 'Delving into Fiqh of Inheritance and Judgements',
      image: '/fiqh advance.JPG',
      bgGradient: 'from-purple-950/90 via-purple-900/50 to-transparent',
    },
    {
      id: 'gal-3',
      title: 'Student Mentorship & Guidance',
      subtitle: 'Direct support and interactive learning paths',
      image: '/mentorship.JPG',
      bgGradient: 'from-indigo-950/90 via-indigo-900/50 to-transparent',
    },
  ];

  const updatesList = [
    {
      id: 'up-1',
      category: 'Convention',
      title: 'Haneef Annual Qur\'an Convention Preparations Begin',
      date: 'July 25, 2026',
      summary: 'Preparations are officially underway for our flagship annual gathering featuring specialized student sessions.',
      imageBg: 'bg-purple-900',
    },
    {
      id: 'up-2',
      category: 'Academics',
      title: 'New Batch of Advanced Arabic Studies Modules Released',
      date: 'July 18, 2026',
      summary: 'Students can now access updated study texts and assignments focused on traditional linguistic structures.',
      imageBg: 'bg-[#661275]',
    },
    {
      id: 'up-3',
      category: 'Community',
      title: 'Monthly Direct Mentorship & Q&A Schedule Announced',
      date: 'July 10, 2026',
      summary: 'Join our upcoming open session via the Telegram channel to address student queries and foundational topics.',
      imageBg: 'bg-[#d4aa04]',
    },
  ];

  return (
    <div className="bg-slate-50 min-h-screen text-gray-800 font-sans">
      
      {/* Hero Section */}
      <section className="bg-[#661275] text-white py-20 px-4 sm:px-6 lg:px-8 text-center relative overflow-hidden">
        <div className="max-w-4xl mx-auto space-y-6 relative z-10">
  
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
             One truth at a time...
          </h1>
          <p className="text-purple-100 text-lg sm:text-xl max-w-2xl mx-auto font-light leading-relaxed">
            Access structured Islamic education online, interactive learning modules, and official institute resources directly from your personalized portal.
          </p>
          <div className="pt-4 flex flex-wrap justify-center gap-4">
            <Link
              href="/signup"
              className="bg-[#d4aa04] hover:bg-[#b89403] text-[#661275] font-bold text-base px-8 py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95"
            >
              Become a Member
            </Link>
          </div>
        </div>
      </section>

      {/* Glassy Gallery Showcase Section */}
      <section className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <span className="text-[#d4aa04] font-bold text-xs uppercase tracking-wider">
            Visual Highlights
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#661275]">Glimpse Into Haneef</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {galleryImages.map((slide) => (
            <div 
              key={slide.id}
              className="relative h-64 rounded-2xl overflow-hidden shadow-lg border border-purple-100 group flex items-end p-6 bg-purple-900"
            >
          {/* Background Photo from /public */}
    {slide.image && (
      <img
        src={slide.image}
        alt={slide.title}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    )}
              {/* Glassy / Semi-opaque Purple Gradient Wash */}
              <div className={`absolute inset-0 bg-gradient-to-t ${slide.bgGradient} backdrop-blur-[2px] transition-all duration-300 group-hover:opacity-95`} />
              
              {/* Content Overlay */}
              <div className="relative z-10 space-y-1 text-white">
                <span className="inline-block w-8 h-1 bg-[#d4aa04] rounded-full mb-2" />
                <h3 className="text-lg font-bold tracking-wide">{slide.title}</h3>
                <p className="text-xs text-purple-200 font-light leading-relaxed">{slide.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-[#661275]">Why Study With Us?</h2>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">Comprehensive learning designed for accessibility and growth.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="bg-white p-8 rounded-2xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-[#661275]/10 text-[#661275] rounded-xl flex items-center justify-center font-bold text-xl mb-4">
              📚
            </div>
            <h3 className="text-xl font-bold text-[#661275] mb-2">Structured Curriculum</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Step-by-step educational paths crafted to give students authentic, well-rounded foundational understanding.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-[#d4aa04]/20 text-[#661275] rounded-xl flex items-center justify-center font-bold text-xl mb-4">
              ⚡
            </div>
            <h3 className="text-xl font-bold text-[#661275] mb-2">Flexible Learning</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Access your student dashboard anytime, track assignment progress, and review course material at your pace.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow">
            <div className="w-12 h-12 bg-[#661275]/10 text-[#661275] rounded-xl flex items-center justify-center font-bold text-xl mb-4">
              🤝
            </div>
            <h3 className="text-xl font-bold text-[#661275] mb-2">Direct Community Reach</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
              Stay connected with institute updates via our official Telegram channel, Instagram, and direct support lines.
            </p>
          </div>

        </div>
      </section>



      {/* Newsletter Signup Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#661275] to-[#520e5e] text-white">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <div className="space-y-3">
            <span className="inline-block px-4 py-1 bg-[#d4aa04] text-[#661275] font-bold text-xs rounded-full uppercase tracking-wider">
              Institute Newsletter
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Never Miss an Update from {SITE_CONFIG.name}
            </h2>
            <p className="text-purple-100 text-sm sm:text-base max-w-xl mx-auto">
              Subscribe to receive weekly articles, course availability announcements, and event schedules directly in your inbox.
            </p>
          </div>

          {subscribed ? (
            <div className="bg-emerald-500/20 border border-emerald-400 text-emerald-100 p-4 rounded-xl text-sm font-medium max-w-md mx-auto">
              Jazakumullahu Khaeran! You have successfully subscribed to our mailing list.
            </div>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                required
                placeholder="Enter your email address..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 px-4 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-purple-200 focus:outline-none focus:ring-2 focus:ring-[#d4aa04] text-sm"
              />
              <button
                type="submit"
                className="bg-[#d4aa04] hover:bg-[#b89403] text-[#661275] font-bold px-6 py-3.5 rounded-xl shadow transition-all duration-200 whitespace-nowrap text-sm"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Direct Contact Banner */}
      <section className="bg-white border-y border-gray-200 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <h3 className="text-2xl font-bold text-[#661275]">Have questions about admissions?</h3>
            <p className="text-gray-600 text-sm mt-1">Reach out directly via line or WhatsApp for immediate support.</p>
          </div>
          <a
            href={SITE_CONFIG.contact.whatsapp}
            target="_blank"
            rel="noreferrer"
            className="bg-[#661275] hover:bg-[#520e5e] text-white font-bold px-6 py-3 rounded-xl shadow transition-all duration-200 whitespace-nowrap"
          >
            Contact Admissions
          </a>
        </div>
      </section>

    </div>
  );
}