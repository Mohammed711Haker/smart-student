"use client";

import { useClerk } from "@clerk/nextjs";

export function SignOutButton() {
  const { signOut } = useClerk();

  return (
    <button
      type="button"
      onClick={() => signOut({ redirectUrl: "/sign-in" })}
      className="text-sm font-semibold text-red-600 text-right w-full"
    >
      تسجيل الخروج
    </button>
  );
}
