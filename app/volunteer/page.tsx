export default function VolunteerPage() {
  const opportunities = [
    {
      title: 'Content Reviewer & Editor',
      commitment: '2–4 hours/week',
      description: 'Assist in reviewing educational essays, linguistic notes, and published texts for accuracy.',
    },
    {
      title: 'Community Support & Moderation',
      commitment: '3–5 hours/week',
      description: 'Help manage student forums, answer portal inquiries, and foster an engaging environment.',
    },
    {
      title: 'Media & Outreach Assistant',
      commitment: '2–3 hours/week',
      description: 'Help distribute announcements, manage digital asset uploads, and organize virtual events.',
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <span className="inline-block px-3 py-1 bg-[#d4aa04]/20 text-[#661275] text-xs font-bold rounded-full uppercase tracking-wider">
            Give Your Time
          </span>
          <h1 className="text-3xl font-extrabold text-[#661275]">Volunteer With Us</h1>
          <p className="text-sm text-gray-600 max-w-xl mx-auto">
            Volunteering is a noble way to support our initiatives and share your expertise with the broader community.
          </p>
        </div>

        {/* Opportunities Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {opportunities.map((opp, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase text-[#d4aa04] bg-[#d4aa04]/10 px-2 py-1 rounded-md">
                  {opp.commitment}
                </span>
                <h2 className="text-base font-bold text-gray-800">{opp.title}</h2>
                <p className="text-xs text-gray-600 leading-relaxed">{opp.description}</p>
              </div>
              <a
                href="mailto:volunteer@haneefinstitute.org"
                className="w-full text-center px-4 py-2 bg-purple-50 hover:bg-[#661275] hover:text-white text-[#661275] font-bold text-xs rounded-xl transition border border-purple-100"
              >
                Sign Up to Volunteer
              </a>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}