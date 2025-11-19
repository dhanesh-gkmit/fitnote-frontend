import React, { useEffect } from "react";
import { ReactComponent as SuccessIcon } from "../../assets/icons/success.svg";
import { ReactComponent as ErrorIcon } from "../../assets/icons/error.svg";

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
        <div className="flex-shrink-0 w-5 h-5">
          {isSuccess ? <SuccessIcon /> : <ErrorIcon />}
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
