import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import EnrollButton from '@/components/courses/EnrollButton';

const FALLBACK_COURSES: Record<
  string,
  {
    id: string;
    title: string;
    category: string;
    level: string;
    duration: string;
    price: number;
    description: string;
    overview: string;
    syllabus: string[];
  }
> = {
  'tajweed-quran-studies': {
    id: 'tajweed-quran-studies',
    title: 'Quran Foundations',
    category: 'Quranic Sciences',
    level: 'Beginner to Intermediate',
    duration: '8 weeks',
    price: 10000,
    description:
      'Master the essential rules of Quran recitation, articulation, and phonetics with practical application.',
    overview:
      'Designed to build accurate, confident Quranic recitation from the ground up. Students practice articulation points (Makharij al-Huruf), letter characteristics (Sifat), and core Tajweed rulings through live instructor correction.',
    syllabus: [
      'Articulation Points (Makharij al-Huruf) & Phonetic Accuracy',
      'Rules of Noon Sakinah, Tanween, and Meem Sakinah',
      'Madd (Elongation), Qalqalah, and Stopping Rules (Waqf)',
      'Guided Juz Amma Recitation & Individual Feedback',
    ],
  },
  'hadith-sciences': {
    id: 'hadith-sciences',
    title: 'Intro to Hadith Studies & Methodology',
    category: 'Prophetic Traditions',
    level: 'Intermediate',
    duration: '12 weeks',
    price: 15000,
    description:
      'Explore core collections of authentic Hadith text analysis, and the foundational methodologies of Hadith verification.',
    overview:
      'An accessible introduction to Mustalah al-Hadith and selected prophetic narrations. Learn how scholars preserved, authenticated, and derived practical guidance from the Sunnah.',
    syllabus: [
      'History of Hadith Compilation & Major Canonical Collections',
      'Classification of Narrations (Sahih, Hasan, Da’if)',
      'Understanding Isnad (Chain) and Matn (Text) Analysis',
      'Selected Readings from Imam al-Nawawi’s Forty Hadith',
    ],
  },
  'islamic-jurisprudence-fiqh': {
    id: 'islamic-jurisprudence-fiqh',
    title: 'Fiqh of worship & Transactions',
    category: 'Jurisprudence',
    level: 'All Levels',
    duration: '12 weeks',
    price: 15000,
    description:
      'A structured study of practical Islamic rulings covering purification, prayer, transactions, and modern everyday ethics.',
    overview:
      'A clear, evidence-grounded study of everyday Islamic jurisprudence covering ritual purification, daily prayers, zakah, fasting, and ethical financial dealings.',
    syllabus: [
      'Rulings of Purification (Taharah) & Daily Prayers (Salah)',
      'Essentials of Fasting (Sawm) and Obligatory Charity (Zakah)',
      'Foundations of Halal Trade, Contracts & Everyday Ethics',
      'Contemporary Case Studies & Open Q&A Sessions',
    ],
  },
  'classical-arabic-language': {
    id: 'classical-arabic-language',
    title: 'Arabic Language Foundations',
    category: 'Linguistics',
    level: 'Beginner',
    duration: '16 weeks',
    price: 25000,
    description:
      'Build a strong foundation in Arabic grammar (Nahw), morphology (Sarf), vocabulary, and comprehension of classical texts.',
    overview:
      'Step-by-step mastery of Arabic sentence structure, verb conjugation, and core vocabulary so students can read, parse, and understand classical and modern Arabic texts directly.',
    syllabus: [
      'Nominal & Verbal Sentences (Al-Jumlah al-Ismiyyah & al-Fi’liyyah)',
      'Case Endings (I’rab) & Core Grammatical Particles',
      'Arabic Root Patterns & Verb Morphology (Sarf)',
      'Guided Reading & Comprehension of Short Classical Texts',
    ],
  },
};

export default async function CourseDescriptionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug);
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: dbCourse } = await supabase
    .from('courses')
    .select('*')
    .or(`slug.eq.${decodedSlug},id.eq.${decodedSlug}`)
    .maybeSingle();

  const fallback = FALLBACK_COURSES[decodedSlug];

  if (!dbCourse && !fallback) {
    return notFound();
  }

  const courseId = dbCourse?.id || fallback?.id || decodedSlug;
  const title = dbCourse?.title || fallback?.title || decodedSlug.replace(/-/g, ' ');
  const category = dbCourse?.category || fallback?.category || 'General Studies';
  const level = dbCourse?.level || fallback?.level || 'All Levels';
  const duration = dbCourse?.duration || fallback?.duration || 'Self-Paced / Cohort';
  const price = Number(dbCourse?.price ?? fallback?.price ?? 15000);
  const description = dbCourse?.description || fallback?.description || '';
  const overview = dbCourse?.overview || fallback?.overview || description;
  const syllabus: string[] =
    Array.isArray(dbCourse?.syllabus) && dbCourse.syllabus.length > 0
      ? dbCourse.syllabus
      : fallback?.syllabus || [
          'Structured weekly modules led by qualified instructors',
          'Interactive coursework, assignments, and progress tracking',
          'End-of-course evaluation and completion certification',
        ];

  let isAlreadyEnrolled = false;
  if (user) {
    const { data: enrollment } = await supabase
      .from('enrollments')
      .select('id')
      .eq('user_id', user.id)
      .in('course_id', [courseId, decodedSlug])
      .eq('status', 'ACTIVE')
      .maybeSingle();

    isAlreadyEnrolled = Boolean(enrollment);
  }

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          href="/courses"
          className="inline-flex items-center text-xs font-bold text-[#661275] hover:underline"
        >
          ← Back to Course Catalog
        </Link>

        {/* Hero Header */}
        <div className="bg-[#661275] text-white p-8 sm:p-10 rounded-3xl shadow-xl space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <span className="px-3 py-1 rounded-full bg-[#d4aa04] text-[#661275]">
              {category}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-purple-100">
              {level}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 text-purple-100">
              Duration: {duration}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold">{title}</h1>
          <p className="text-sm text-purple-100 leading-relaxed max-w-2xl">
            {description}
          </p>
        </div>

        {/* Course Details & Tuition Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-[#661275]">Program Overview</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{overview}</p>
            </div>

            <div className="space-y-3 pt-4 border-t border-gray-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Course Modules &amp; Syllabus
              </h3>
              <ul className="space-y-2.5 text-sm text-gray-700">
                {syllabus.map((topic, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-purple-50 text-[#661275] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Enrollment & Tuition Sidebar */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-5 self-start">
            <div className="space-y-1 pb-4 border-b border-gray-100">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 block">
                Program Tuition
              </span>
              <p className="text-3xl font-bold text-[#661275]">
                ₦{price.toLocaleString()}
              </p>
              <span className="text-[11px] text-gray-400 block">
                Full access • {duration}
              </span>
            </div>

            <ul className="space-y-2 text-xs text-gray-600">
              <li>✓ Live &amp; structured study materials</li>
              <li>✓ Lesson progress &amp; grade tracking</li>
              <li>✓ Official certificate upon completion</li>
            </ul>

            <EnrollButton
              courseId={courseId}
              amountInNaira={price}
              isAlreadyEnrolled={isAlreadyEnrolled}
            />
          </div>
        </div>
      </div>
    </div>
  );
}