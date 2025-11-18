// src/pages/trainer/components/ClientsSection.jsx
import React from "react";
import { Link } from "react-router-dom";

export default function ClientsSection({ headingLabel, clients = [], loading, onDelete }) {
  return (
    <section aria-labelledby="clients-heading">
      <div className="flex items-center justify-between">
        <h1 id="clients-heading" className="text-3xl font-semibold text-[#d7f7ec]">
          {headingLabel}
        </h1>
        <div className="text-sm text-[#9bd8c4]">Total: {clients.length}</div>
      </div>

      <div className="mt-6">
        <div className="w-full rounded-2xl bg-black/40 border border-white/10 backdrop-blur-lg">
          <div className="h-[45rem] overflow-x-auto overflow-y-auto w-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <table className="min-w-[720px] w-full table-fixed">
              <thead>
                <tr>
                  <th className="px-6 py-4 text-left w-1/2 text-[#15e38a] font-semibold whitespace-nowrap">
                    Client Name
                  </th>
                  <th className="px-6 py-4 text-left w-1/4 text-[#15e38a] font-semibold whitespace-nowrap">
                    Created At
                  </th>
                  <th className="px-6 py-4 text-left w-1/4 text-[#15e38a] font-semibold whitespace-nowrap">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="3" className="p-6 text-[#9bd8c4]">
                      Loading…
                    </td>
                  </tr>
                ) : clients.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="p-6 text-[#9bd8c4]">
                      No clients found.
                    </td>
                  </tr>
                ) : (
                  clients.map((client) => (
                    <tr key={client._id} className="border-t border-white/5">
                      <td className="px-6 py-4 text-[#d7f7ec] whitespace-nowrap">{client.full_name}</td>
                      <td className="px-6 py-4 text-[#9bd8c4] whitespace-nowrap">
                        {new Date(client.createdAt ?? client.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2 flex-wrap">
                          <Link
                            to={`/trainer/clients/${client._id}/workouts`}
                            className="inline-block px-3 py-1 rounded bg-[#15e38a] text-black text-sm whitespace-nowrap hover:bg-[#12c977]"
                          >
                            Workout
                          </Link>
                          <Link
                            to={`/trainer/clients/${client._id}/diet`}
                            className="inline-block px-3 py-1 rounded bg-[#4ade80] text-black text-sm whitespace-nowrap hover:bg-[#22c55e]"
                          >
                            Diet
                          </Link>
                          <Link
                            to={`/trainer/clients/${client._id}/history`}
                            className="inline-block px-3 py-1 rounded bg-[#60fab7] text-black text-sm whitespace-nowrap hover:bg-[#74d581]"
                          >
                            History
                          </Link>
                          <button
                            onClick={() => onDelete?.(client._id, client.full_name)}
                            className="inline-block px-3 py-1 rounded border border-[#f87171] text-[#f87171] text-sm whitespace-nowrap hover:bg-[#f87171]/10"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}