'use client';

import { useTransition } from 'react';
import { initializeCoursePayment } from '@/app/actions/payment';

interface EnrollButtonProps {
  courseId: string;
  amountInNaira: number;
  isAlreadyEnrolled?: boolean;
}

export default function EnrollButton({
  courseId,
  amountInNaira,
  isAlreadyEnrolled = false,
}: EnrollButtonProps) {
  const [isPending, startTransition] = useTransition();

  // FIX: Make sure this links to /portal/courses/${courseId}
  if (isAlreadyEnrolled) {
    return (
      <a
        href={`/portal/courses/${courseId}`}
        className="inline-flex items-center justify-center w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-6 rounded-xl shadow transition text-sm"
      >
        ✓ Go to Course Portal
      </a>
    );
  }

  const handleEnroll = () => {
    startTransition(async () => {
      await initializeCoursePayment(courseId, amountInNaira);
    });
  };

  return (
    <button
      onClick={handleEnroll}
      disabled={isPending}
      className="w-full bg-[#d4aa04] hover:bg-[#b89403] text-[#661275] font-bold py-3 px-6 rounded-xl shadow transition text-sm disabled:opacity-50 flex items-center justify-center space-x-2"
    >
      {isPending ? (
        <span>Processing Enrollment...</span>
      ) : (
        <span>Enroll Now • ₦{amountInNaira.toLocaleString()}</span>
      )}
    </button>
  );
}