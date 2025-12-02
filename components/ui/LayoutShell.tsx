"use client";

import { ReactNode } from "react";

export default function LayoutShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-60 bg-[#0A2A59] text-white p-4">
        <h2 className="text-xl font-bold mb-6">mPorto</h2>

        <nav className="space-y-3">
          <a className="block hover:text-blue-300">Dashboard</a>
          <a className="block hover:text-blue-300">Check-Ins</a>
          <a className="block hover:text-blue-300">Check-Outs</a>
          <a className="block hover:text-blue-300">Waiting</a>
          <a className="block hover:text-blue-300">Completed</a>
          <a className="block hover:text-blue-300">User Mgmt</a>
        </nav>
      </aside>

      {/* Right main area */}
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
