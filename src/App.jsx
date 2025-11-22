import React from "react";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ClientsProvider } from "./context/ClientsContext";
import AppRoutes from "./routes/AppRoutes";
import bgImage from "./assets/backgroundImage.png";

function App() {
  return (
    <AuthProvider>
      <div
        style={{
          maxHeight: "100vh",
          backgroundImage: `url(${bgImage})`,
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
        }}
      >
        <BrowserRouter>
          <ClientsProvider>
            <AppRoutes />
          </ClientsProvider>
        </BrowserRouter>
      </div>
    </AuthProvider>
  );
}

export default App;
