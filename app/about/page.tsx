import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/constants';

export default function AboutPage() {
  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-12">
        
        {/* Banner */}
        <div className="bg-[#661275] text-white p-8 sm:p-12 rounded-3xl shadow-xl text-center space-y-3">
          <span className="inline-block px-3 py-1 bg-[#d4aa04] text-[#661275] text-xs font-bold rounded-full uppercase tracking-wider">
            About Us
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            About {SITE_CONFIG.name}
          </h1>
          <p className="text-purple-200 text-sm sm:text-base max-w-2xl mx-auto">
             Haneef Institute is an Islamic educational institution dedicated to spreading authentic Islamic knowledge by the Qur'an and Sunnah. Our mission is to nurture individuals who combine sound understanding of the Deen with exemplary character and sincere worship. Through structured learning, qualified instructors, and a commitment to excellence, we aim to empower students of all ages to strengthen their faith, deepen their connection with Allah, and positively impact their communities. 
          </p>
        </div>

        {/* Vision & Mission */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-3">
            <h2 className="text-2xl font-bold text-[#661275]">Our Mission</h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              To nurture student who don't just earn a certifacte, but sincerity in what they study, create high-quality educational programs that combine authentic foundational learning with modern digital tools, making structured study accessible to every dedicated learner.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-3">
            <h2 className="text-2xl font-bold text-[#661275]">Our Vision</h2>
            <p className="text-gray-600 text-sm leading-relaxed">
              To serve as a leading Islamic educational hub known for academic integrity, personal mentorship, and structured advancement across all core disciplines.
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-[#d4aa04]/10 border border-[#d4aa04]/30 rounded-2xl p-8 text-center space-y-4">
          <h3 className="text-xl font-bold text-[#661275]">Ready to Start Your Journey? Bismillah!</h3>
          <p className="text-gray-600 text-sm max-w-xl mx-auto">
            Join several other students currently enrolled in our programs. Register today!
          </p>
          <Link
            href="/signup"
            className="inline-block bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-sm px-6 py-3 rounded-xl shadow transition"
          >
            Create Account
          </Link>
        </div>

      </div>
    </div>
  );
}