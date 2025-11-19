import React from "react";

const Forbidden = () => {
  return (
    <div className="h-screen flex flex-col justify-center items-center">
      <h1 className="text-3xl font-bold">403 — Forbidden</h1>
      <p className="text-lg mt-2">You do not have permission to access this page.</p>
    </div>
  );
};

export default Forbidden;
