// src/pages/trainer/components/ClientInfoCard.jsx
import React from "react";

export default function ClientInfoCard({ client }) {
  if (!client) return null;

  return (
    <div className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-lg p-4 sm:p-6 mb-4 sm:mb-6">
      <h2 className="text-xl sm:text-2xl font-semibold text-[#d7f7ec] mb-3 sm:mb-4">Client Information</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div>
          <p className="text-xs sm:text-sm text-[#9bd8c4] mb-1">Full Name</p>
          <p className="text-base sm:text-lg font-medium text-[#d7f7ec] break-words">{client.full_name || "—"}</p>
        </div>
        <div>
          <p className="text-xs sm:text-sm text-[#9bd8c4] mb-1">Age</p>
          <p className="text-base sm:text-lg font-medium text-[#d7f7ec]">{client.age || "—"}</p>
        </div>
        <div>
          <p className="text-xs sm:text-sm text-[#9bd8c4] mb-1">Weight (kg)</p>
          <p className="text-base sm:text-lg font-medium text-[#d7f7ec]">{client.weight || "—"}</p>
        </div>
        <div>
          <p className="text-xs sm:text-sm text-[#9bd8c4] mb-1">Height (cm)</p>
          <p className="text-base sm:text-lg font-medium text-[#d7f7ec]">{client.height || "—"}</p>
        </div>
      </div>
    </div>
  );
}

