// src/components/Sidebar.jsx
import React from "react";
import { NavLink, useLocation } from "react-router-dom";

function normalizePath(p) {
  if (!p) return "/";
  // remove trailing slashes (except root)
  return p === "/" ? "/" : p.replace(/\/+$/, "");
}

export default function Sidebar({ open = true, onClose = () => {} }) {
  const location = useLocation();
  const current = normalizePath(location.pathname);
  const [selectedItem, setSelectedItem] = React.useState(current);

  React.useEffect(() => {
    setSelectedItem(current);
  }, [current]);

  const panel = (
    <div className="h-full w-64 p-6 flex flex-col" aria-label="Primary">
      <div className="mb-8">
        <div className="text-2xl font-bold text-[#d7f7ec]">FitNote</div>
      </div>

      <nav className="flex-1" aria-label="Trainer navigation">
        <ul className="space-y-2">
          {[
            { to: "/trainer/clients", label: "All Clients" },
            { to: "/trainer/clients/add", label: "Add Client" },
            { to: "/trainer/create-workout", label: "Create Workout" },
            { to: "/trainer/create-diet", label: "Create Diet" },
            { to: "/trainer/workouts", label: "All Workouts" },
            { to: "/trainer/templates", label: "All Diet Templates" },
          ].map((item) => {
            const to = normalizePath(item.to);
            const highlighted = selectedItem === to;

            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={() =>
                    [
                      "block px-4 py-3 rounded text-sm font-medium transition-colors",
                      highlighted
                        ? "bg-[#15e38a] text-black"
                        : "text-[#9bd8c4] hover:bg-[#0b524e]",
                    ].join(" ")
                  }
                  onClick={() => {
                    setSelectedItem(to);
                    onClose();
                  }}
                  aria-current={highlighted ? "page" : undefined}
                >
                  {item.label}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );

  return (
    <>
      {/* Desktop: static sidebar */}
      <aside className="hidden lg:block relative z-20" style={{ width: 256 }}>
        <div className="absolute inset-y-0 left-0 w-64 bg-[#053030]/80" aria-hidden />
        <div className="relative z-10">{panel}</div>
      </aside>

      {/* Mobile drawer */}
      <div
        className={`lg:hidden fixed inset-0 z-30 transition-opacity ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden={!open}
      >
        <div
          className={`absolute inset-0 bg-black/50 transition-opacity ${
            open ? "opacity-100" : "opacity-0"
          }`}
          onClick={onClose}
        />
        <div
          className={`absolute left-0 top-0 bottom-0 w-64 transform transition-transform ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
          role="dialog"
          aria-modal="true"
        >
          <div className="h-full bg-[#053030]/90">
            {panel}
          </div>
        </div>
      </div>
    </>
  );
}
