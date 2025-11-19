import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import bg from "../../assets/backgroundImage.png";

import Toast from "../../components/Toast";

const TainerLogin = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState(null);

  const { login } = useAuth();
  const navigate = useNavigate();

  const [toast, setToast] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr(null);

    try {
      const { message, user } = await login(username, password, "trainer");
      setToast({ message: message || "Login successful", type: "success" });
      
      // time out here is for toast visibility before navigation
      setTimeout(() => navigate("/trainer/clients", { replace: true }), 700);
    } catch (err) {
      const serverMsg =
        err?.response?.data?.msg ||
        err?.response?.data?.message ||
        err?.message ||
        "Login failed";

      setToast({ message: serverMsg, type: "error" });
    }
  };

  return (
    <>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      <div className="h-screen overflow-hidden bg-gradient-to-b from-[#071019] via-[#071822] to-[#02161a] flex items-center justify-center">
        <div className="relative w-full h-screen max-h-screen bg-[#0E1A20] rounded-none shadow-2xl overflow-hidden border border-gray-700/50 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-3 sm:p-4 border-b border-gray-700/50">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 sm:w-3 sm:h-3 rounded-full bg-green-500"></span>
              <div className="text-xl sm:text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#5efc7d] to-[#49f0b6]">
                Fit<span className="text-white">Note</span>
              </div>
            </div>
          </div>

          {/* Background + Form */}
          <div
            className="flex-grow flex items-center justify-center max-h-full overflow-y-auto"
            style={{
              backgroundImage: `url(${bg})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          >
            <div className="w-full max-w-sm p-4 sm:p-6 md:p-8">
              <form onSubmit={handleSubmit}>
                <h2 className="text-xl sm:text-2xl font-bold text-green-400 mb-6 text-center">
                  TRAINER ACCESS
                </h2>

                <label className="block mb-4">
                  <input
                    className="mt-2 block w-full px-4 py-3 rounded-md bg-gray-800 border border-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 placeholder:text-gray-500 text-white"
                    placeholder="Trainer Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </label>

                <label className="block mb-6">
                  <input
                    type="password"
                    className="mt-2 block w-full px-4 py-3 rounded-md bg-gray-800 border border-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 placeholder:text-gray-500 text-white"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>

                {err && (
                  <div className="text-sm text-rose-400 mb-4 text-center">
                    {err}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 rounded-md bg-green-500 text-black font-semibold shadow-md hover:bg-green-600 transition transform cursor-pointer"
                >
                  LOG IN
                </button>

                <div className="flex items-center justify-between mt-4 text-xs text-gray-400">
                  <Link
                    to="/login"
                    className="flex items-center gap-1 text-green-400 font-medium relative group cursor-pointer"
                  >
                    <span>Log in as User</span>
                    <span className="transition-transform duration-200 group-hover:translate-x-1">
                      →
                    </span>
                    <span className="absolute left-0 -bottom-[2px] w-0 h-[1px] bg-green-400 transition-all duration-300 group-hover:w-full"></span>
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TainerLogin;
