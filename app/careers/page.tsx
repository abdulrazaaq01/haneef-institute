export default function CareersPage() {
  const openRoles = [
    {
      title: 'Full-Stack Developer (Next.js)',
      type: 'Remote / Part-Time',
      department: 'Engineering',
      description: 'Help us scale our digital learning platform and build high-performance community tools.',
    },
    {
      title: 'Arabic & Islamic Studies Tutor',
      type: 'Remote / Part-Time',
      department: 'Teaching',
      description: 'Teach and guide students through their Hifdh Journey and profer adequate mentorship',
    },
    {
      title: 'Graphic Design Lead',
      type: 'On-site / Contract',
      department: 'Creative & Publishing',
      description: 'Manage digital layouts, vector branding assets, and educational textbook publications.',
    },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <span className="inline-block px-3 py-1 bg-[#d4aa04]/20 text-[#661275] text-xs font-bold rounded-full uppercase tracking-wider">
            Join Our Team
          </span>
          <h1 className="text-3xl font-extrabold text-[#661275]">Careers at Haneef Institute</h1>
          <p className="text-sm text-gray-600 max-w-xl mx-auto">
            Build your professional skills while contributing to a mission-driven community of learners and educators.
          </p>
        </div>

        {/* Listings */}
        <div className="space-y-4">
          {openRoles.map((role, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-0.5 bg-purple-50 text-[#661275] font-bold text-[10px] rounded-md">
                    {role.department}
                  </span>
                  <span className="text-xs text-gray-400 font-medium">{role.type}</span>
                </div>
                <h2 className="text-lg font-bold text-gray-800">{role.title}</h2>
                <p className="text-xs text-gray-600">{role.description}</p>
              </div>
              <a
                href="mailto:careers@haneefinstitute.org"
                className="inline-flex justify-center items-center px-5 py-2.5 bg-[#661275] hover:bg-[#520e5e] text-white font-bold text-xs rounded-xl shadow transition whitespace-nowrap"
              >
                Apply Now
              </a>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}