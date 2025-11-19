import React from "react";

const Forbidden = () => {
  return (
    <div className="h-screen flex flex-col justify-center items-center text-center px-4">
      <h1 className="text-4xl font-bold mb-2">403 — Forbidden</h1>
      <p className="text-lg text-gray-500">
        You do not have permission to access this page.
      </p>
    </div>
  );
};

export default Forbidden;
