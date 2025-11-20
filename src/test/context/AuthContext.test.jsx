import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "../../context/AuthContext";
import { login, logout, getMe } from "../../services/authService";

vi.mock("../../services/authService", () => ({
  login: vi.fn(),
  logout: vi.fn(),
  getMe: vi.fn(),
}));

const TestComponent = () => {
  const {
    user,
    initializing,
    login: handleLogin,
    logout: handleLogout,
  } = useAuth();

  if (initializing) return <div>Initializing...</div>;

  return (
    <div>
      <div data-testid="user">{user ? JSON.stringify(user) : "No user"}</div>
      <button onClick={() => handleLogin("test", "pass", "client")}>
        Login
      </button>
      <button onClick={() => handleLogout()}>Logout</button>
    </div>
  );
};

describe("AuthContext", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("should initialize with user from localStorage", async () => {
    const mockUser = { id: "user-123", username: "testuser", role: "client" };
    localStorage.setItem("token", "test-token");
    localStorage.setItem("user", JSON.stringify(mockUser));

    getMe.mockResolvedValue(mockUser);

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.queryByText("Initializing...")).not.toBeInTheDocument();
    });

    const userElement = screen.getByTestId("user");
    expect(JSON.parse(userElement.textContent)).toEqual(mockUser);
  });

  it("should initialize with null user when no token exists", async () => {
    localStorage.clear();

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.queryByText("Initializing...")).not.toBeInTheDocument();
    });

    expect(screen.getByTestId("user")).toHaveTextContent("No user");
  });

  it("should handle login successfully", async () => {
    const mockUser = { id: "user-123", username: "testuser", role: "client" };
    const mockResponse = {
      message: "Login successful",
      accessToken: "token-123",
      user: mockUser,
    };

    login.mockResolvedValue(mockResponse);

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.queryByText("Initializing...")).not.toBeInTheDocument();
    });

    const loginButton = screen.getByText("Login");
    loginButton.click();

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith("test", "pass", "client");
    });
  });

  it("should handle logout successfully", async () => {
    const mockUser = { id: "user-123", username: "testuser", role: "client" };
    localStorage.setItem("token", "test-token");
    localStorage.setItem("user", JSON.stringify(mockUser));

    getMe.mockResolvedValue(mockUser);
    logout.mockResolvedValue();

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.queryByText("Initializing...")).not.toBeInTheDocument();
    });

    const logoutButton = screen.getByText("Logout");
    logoutButton.click();

    await waitFor(() => {
      expect(logout).toHaveBeenCalled();
    });
  });

  it("should clear user on getMe error", async () => {
    localStorage.setItem("token", "invalid-token");

    getMe.mockRejectedValue(new Error("Unauthorized"));

    render(
      <AuthProvider>
        <TestComponent />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.queryByText("Initializing...")).not.toBeInTheDocument();
    });

    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
    expect(screen.getByTestId("user")).toHaveTextContent("No user");
  });
});
