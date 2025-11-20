import React from "react";

export default function AddClientModal({
  open,
  formData,
  creating,
  onClose,
  onChange,
  onSubmit,
}) {
  if (!open) return null;

  return (
   <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
  <div
    className="absolute inset-0 bg-black/70 backdrop-blur-sm"
    onClick={onClose}
  />
  <div className="relative z-[1000] w-full max-w-lg rounded-2xl border border-white/10
                  bg-[#020c0b]/95 p-4 sm:p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl sm:text-2xl font-semibold text-[#d7f7ec] mb-4 text-center sm:text-left">
          Add Client
        </h2>

        <form className="space-y-4" onSubmit={onSubmit}>
          {/* Username */}
          <div>
            <label className="block text-sm text-[#9bd8c4] mb-1">
              Username *
            </label>
            <input
              className="
                w-full rounded-lg bg-[#052a28]
                border border-[#0f544f]
                px-4 py-2 
                text-[#d7f7ec]
                focus:outline-none focus:ring-2 focus:ring-[#15e38a]
              "
              value={formData.username}
              onChange={(e) => onChange("username", e.target.value)}
              placeholder="client.username"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm text-[#9bd8c4] mb-1">
              Password *
            </label>
            <input
              type="password"
              className="
                w-full rounded-lg bg-[#052a28]
                border border-[#0f544f]
                px-4 py-2 
                text-[#d7f7ec]
                focus:outline-none focus:ring-2 focus:ring-[#15e38a]
              "
              value={formData.password}
              onChange={(e) => onChange("password", e.target.value)}
              placeholder="Strong password"
            />
          </div>

          {/* Full Name */}
          <div>
            <label className="block text-sm text-[#9bd8c4] mb-1">
              Full Name
            </label>
            <input
              className="
                w-full rounded-lg bg-[#052a28]
                border border-[#0f544f]
                px-4 py-2 
                text-[#d7f7ec]
                focus:outline-none focus:ring-2 focus:ring-[#15e38a]
              "
              value={formData.fullName}
              onChange={(e) => onChange("fullName", e.target.value)}
              placeholder="Client full name"
            />
          </div>

          {/* Grid Section */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Age */}
            <div>
              <label className="block text-sm text-[#9bd8c4] mb-1">
                Age
              </label>
              <input
                type="number"
                min="0"
                className="
                  w-full rounded-lg bg-[#052a28]
                  border border-[#0f544f]
                  px-4 py-2 
                  text-[#d7f7ec]
                  focus:outline-none focus:ring-2 focus:ring-[#15e38a]
                "
                value={formData.age}
                onChange={(e) => onChange("age", e.target.value)}
                placeholder="25"
              />
            </div>

            {/* Weight */}
            <div>
              <label className="block text-sm text-[#9bd8c4] mb-1">
                Weight (kg)
              </label>
              <input
                type="number"
                min="0"
                className="
                  w-full rounded-lg bg-[#052a28]
                  border border-[#0f544f]
                  px-4 py-2 
                  text-[#d7f7ec]
                  focus:outline-none focus:ring-2 focus:ring-[#15e38a]
                "
                value={formData.weight}
                onChange={(e) => onChange("weight", e.target.value)}
                placeholder="70"
              />
            </div>

            {/* Height */}
            <div>
              <label className="block text-sm text-[#9bd8c4] mb-1">
                Height (cm)
              </label>
              <input
                type="number"
                min="0"
                className="
                  w-full rounded-lg bg-[#052a28]
                  border border-[#0f544f]
                  px-4 py-2 
                  text-[#d7f7ec]
                  focus:outline-none focus:ring-2 focus:ring-[#15e38a]
                "
                value={formData.height}
                onChange={(e) => onChange("height", e.target.value)}
                placeholder="175"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="
                px-4 py-2 rounded-lg 
                border border-transparent 
                text-sm text-[#9bd8c4] 
                hover:text-white
              "
              disabled={creating}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="
                px-4 py-2 rounded-lg 
                bg-[#15e38a] text-black 
                font-semibold 
                hover:bg-[#12c977] 
                disabled:opacity-60 disabled:cursor-not-allowed
              "
              disabled={creating}
            >
              {creating ? "Creating..." : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
