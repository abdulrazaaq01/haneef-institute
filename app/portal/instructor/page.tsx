import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function InstructorPortalPage() {
  const supabase = await createClient();

  // 1. Authenticate user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login?message=Please+log+in+to+access+the+tutor+portal.');
  }

  // 2. Fetch instructor details and assigned courses
  // (Assuming you have tables for courses linked to instructors)
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single();

  const { data: courses, error: coursesError } = await supabase
    .from('courses')
    .select('id, title, description, category, created_at')
    .eq('instructor_id', user.id);

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100 gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-purple-600 bg-purple-50 px-3 py-1 rounded-full">
              Instructor Portal
            </span>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mt-2">
              Welcome back, {profile?.full_name || 'Educator'} 👋
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Manage your curriculum, track student progress, and upload course materials.
            </p>
          </div>
          <Link
            href="/portal/instructor/courses/new"
            className="bg-purple-600 hover:bg-purple-700 text-white font-medium px-5 py-2.5 rounded-xl transition shadow-sm text-sm"
          >
            + Create New Course
          </Link>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-sm font-medium text-gray-500">Assigned Courses</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{courses?.length || 0}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-sm font-medium text-gray-500">Active Students</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">--</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <p className="text-sm font-medium text-gray-500">Pending Reviews</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">0</p>
          </div>
        </div>

        {/* Courses Section */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Your Courses</h2>
          
          {coursesError && (
            <p className="text-red-500 text-sm">Error loading courses.</p>
          )}

          {!courses || courses.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-gray-100 rounded-xl">
              <p className="text-gray-400 text-sm">You haven't created or been assigned any courses yet.</p>
              <Link
                href="/portal/instructor/courses/new"
                className="text-purple-600 font-medium text-sm mt-2 inline-block hover:underline"
              >
                Get started by creating your first course &rarr;
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {courses.map((course) => (
                <div key={course.id} className="border border-gray-100 rounded-xl p-5 hover:border-purple-200 transition flex flex-col justify-between">
                  <div>
                    <span className="text-xs text-gray-400 uppercase tracking-wider">{course.category || 'General'}</span>
                    <h3 className="font-semibold text-gray-900 text-lg mt-1">{course.title}</h3>
                    <p className="text-gray-500 text-sm mt-2 line-clamp-2">{course.description}</p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-gray-50 flex justify-between items-center">
                    <span className="text-xs text-gray-400">
                      Added: {new Date(course.created_at).toLocaleDateString()}
                    </span>
                    <Link
                      href={`/portal/instructor/courses/${course.id}`}
                      className="text-purple-600 font-medium text-sm hover:underline"
                    >
                      Manage Course &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}