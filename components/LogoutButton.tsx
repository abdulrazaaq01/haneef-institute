'use client';

import { logout } from '@/app/actions/auth';

export default function LogoutButton({ className }: { className?: string }) {
  return (
    <form action={logout} className="inline-block">
      <button
        type="submit"
        className={
          className ||
          "px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow transition"
        }
      >
        Log Out
      </button>
    </form>
  );
}