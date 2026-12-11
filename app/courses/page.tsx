import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

const FALLBACK_COURSES = [
  {
    id: 'tajweed-quran-studies',
    title: 'Quran Foundations',
    category: 'Quranic Sciences',
    level: 'Beginner to Intermediate',
    description:
      'Master the essential rules of Quran recitation, articulation, and phonetics with practical application.',
    price: 10000,
    duration: '8 weeks',
    status: 'Enrolling Now',
  },
  {
    id: 'hadith-sciences',
    title: 'Intro to Hadith Studies & Methodology',
    category: 'Prophetic Traditions',
    level: 'Intermediate',
    description:
      'Explore core collections of authentic Hadith text analysis, and the foundational methodologies of Hadith verification.',
    price: 15000,
    duration: '12 weeks',
    status: 'Enrolling Now',
  },
  {
    id: 'islamic-jurisprudence-fiqh',
    title: 'Fiqh of worship & Transactions',
    category: 'Jurisprudence',
    level: 'All Levels',
    description:
      'A structured study of practical Islamic rulings covering purification, prayer, transactions, and modern everyday ethics.',
    price: 15000,
    duration: '12 weeks',
    status: 'Enrolling Now',
  },
  {
    id: 'classical-arabic-language',
    title: 'Arabic Language Foundations',
    category: 'Linguistics',
    level: 'Beginner',
    description:
      'Build a strong foundation in Arabic grammar (Nahw), morphology (Sarf), vocabulary, and comprehension of classical texts.',
    price: 25000,
    duration: '16 weeks',
    status: 'Enrolling Now',
  },
];

export default async function CoursesPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: dbCourses } = await supabase
    .from('courses')
    .select('*')
    .order('created_at', { ascending: false });

  const coursesToDisplay =
    dbCourses && dbCourses.length > 0 ? dbCourses : FALLBACK_COURSES;

  let userEnrollmentIds: string[] = [];
  if (user) {
    const { data: enrollments } = await supabase
      .from('enrollments')
      .select('course_id')
      .eq('user_id', user.id)
      .eq('status', 'ACTIVE');

    if (enrollments) {
      userEnrollmentIds = enrollments.map((e) => e.course_id);
    }
  }

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">
        {/* Banner */}
        <div className="bg-[#661275] text-white p-6 sm:p-10 lg:p-12 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between md:items-center gap-6">
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 bg-[#d4aa04] text-[#661275] text-xs font-bold rounded-full uppercase tracking-wider">
              Course Catalog
            </span>
            <h1 className="text-2xl sm:text-4xl font-bold">Explore Our Programs</h1>
            <p className="text-xs sm:text-sm text-purple-200 max-w-xl leading-relaxed">
              Structured Islamic and linguistic studies under expert guidance.
            </p>
          </div>
          {!user && (
            <Link
              href="/signup"
              className="bg-[#d4aa04] hover:bg-[#b89403] text-[#661275] font-bold text-xs px-5 py-3 rounded-xl transition shadow text-center self-start md:self-auto shrink-0"
            >
              Create Student Account →
            </Link>
          )}
        </div>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {coursesToDisplay.map((course: any) => {
            const activeCourseSlug = course.slug || course.id || 'tajweed-quran-studies';
            const isEnrolled =
              userEnrollmentIds.includes(activeCourseSlug) ||
              userEnrollmentIds.includes(course.id);

            return (
              <div
                key={activeCourseSlug}
                className="bg-white rounded-3xl border border-gray-100 p-5 sm:p-6 space-y-5 flex flex-col justify-between shadow-sm hover:shadow-md transition min-w-0"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
                    <span className="font-bold uppercase text-[#661275] bg-purple-50 px-2.5 py-1 rounded-lg">
                      {course.category}
                    </span>
                    <span className="text-gray-400 font-medium text-[11px]">
                      {course.level}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-[#661275] leading-snug">
                    {course.title}
                  </h2>

                  <p className="text-gray-600 text-xs leading-relaxed">
                    {course.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-100 space-y-3">
                  {course.duration && (
                    <div className="flex items-center justify-between text-[11px] text-gray-500 font-medium">
                      <span>Duration: {course.duration}</span>
                      {typeof course.price === 'number' && (
                        <span className="font-bold text-[#661275]">
                          ₦{course.price.toLocaleString()}
                        </span>
                      )}
                    </div>
                  )}

                  <Link
                    href={`/courses/${encodeURIComponent(activeCourseSlug)}`}
                    className={`block w-full text-center font-bold text-xs py-3 px-4 rounded-xl transition shadow-sm ${
                      isEnrolled
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-[#d4aa04] hover:bg-[#b89403] text-[#661275]'
                    }`}
                  >
                    {isEnrolled ? 'View Enrolled Course →' : 'Enroll Now'}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}