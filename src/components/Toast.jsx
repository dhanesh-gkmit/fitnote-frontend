import React, { useEffect } from "react";

/**
 * Responsive Toast
 * - centered top
 * - responsive width (90% on very small screens, up to max 520px)
 * - icon for success/error
 * - auto-dismiss and manual close
 */
const Toast = ({ message, type = "error", onClose }) => {
  useEffect(() => {
    const t = setTimeout(() => onClose?.(), 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  const isSuccess = type === "success";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`
        fixed top-6 left-1/2 -translate-x-1/2
        w-[90%] max-w-[520px] sm:max-w-[420px] md:max-w-[480px]
        px-5 py-3 rounded-xl shadow-2xl z-[9999]
        backdrop-blur-md border
        ${isSuccess ? "bg-green-600/10 border-green-500 text-green-300" : "bg-red-600/10 border-red-500 text-red-300"}
      `}
    >
      <div className="flex items-center gap-3">
        {/* icon */}
        <div className="flex-shrink-0">
          {isSuccess ? (
            <svg className="w-5 h-5 text-green-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 00-1.414-1.414L8 11.172 4.707 7.879A1 1 0 003.293 9.293l4 4a1 1 0 001.414 0l8-8z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg className="w-5 h-5 text-red-300" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11V5a1 1 0 10-2 0v2a1 1 0 102 0zm0 6a1 1 0 11-2 0 1 1 0 012 0z" clipRule="evenodd" />
            </svg>
          )}
        </div>

        {/* message */}
        <div className="flex-1 text-sm font-medium leading-snug">
          {message}
        </div>

        {/* close */}
        <button
          onClick={() => onClose?.()}
          className="ml-3 text-sm opacity-80 hover:opacity-100 focus:outline-none"
          aria-label="Dismiss toast"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export default Toast;
