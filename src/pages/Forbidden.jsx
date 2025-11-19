import React from "react";

const Forbidden = () => {
  return (
    <div style={{
      height: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      flexDirection: "column"
    }}>
      <h1>403 — Forbidden</h1>
      <p>You do not have permission to access this page.</p>
    </div>
  );
};

export default Forbidden;


