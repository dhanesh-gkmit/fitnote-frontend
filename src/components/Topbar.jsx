// src/components/Topbar.jsx
import React from "react";
export default function Topbar({ username, onMenuToggle, isMenuOpen, onSignOut }) {
  return (
    <header className="w-full flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4" aria-label="Topbar">
      <div className="flex items-center gap-2 sm:gap-3">
        {/* hamburger for mobile */}
        <button
          onClick={onMenuToggle}
          aria-controls="mobile-sidebar"
          aria-expanded={isMenuOpen}
          className="lg:hidden p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-[#15e38a] bg-black/10"
        >
          <svg className="w-5 h-5 sm:w-6 sm:h-6 text-[#d7f7ec]" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span className="sr-only">Toggle navigation</span>
        </button>
        <div className="text-sm sm:text-base text-[#d7f7ec] truncate max-w-[150px] sm:max-w-none">
          {username}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={onSignOut}
          className="px-2 sm:px-3 py-1 sm:py-1.5 rounded bg-[#0b524e] hover:bg-[#0f6f63] text-xs sm:text-sm text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#15e38a] cursor-pointer whitespace-nowrap"
          aria-label="Sign out"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
