"use client";

import { useRouter } from "next/navigation";

export function HomeButton() {
  const router = useRouter();

  return (
    <button
      onClick={() => router.push("/dashboard")}
      className="fixed top-4 left-4 z-50 w-10 h-10 bg-card rounded-full shadow-md border border-border flex items-center justify-center text-lg hover:shadow-lg hover:scale-105 transition-all cursor-pointer"
      title="Menu główne"
    >
      🏠
    </button>
  );
}
