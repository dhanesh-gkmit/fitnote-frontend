import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ClientLogin from "../../pages/client/ClientLogin";
import { AuthProvider } from "../../context/AuthContext";

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock auth service
vi.mock("../../services/authService", () => ({
  login: vi.fn(),
}));

import { login } from "../../services/authService";

describe("ClientLogin Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("should render login form", () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <ClientLogin />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByPlaceholderText("Username")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Password")).toBeInTheDocument();
    expect(screen.getByText("LOG IN")).toBeInTheDocument();
  });

  it("should update username input", () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <ClientLogin />
        </AuthProvider>
      </MemoryRouter>
    );

    const usernameInput = screen.getByPlaceholderText("Username");
    fireEvent.change(usernameInput, { target: { value: "testuser" } });

    expect(usernameInput.value).toBe("testuser");
  });

  it("should update password input", () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <ClientLogin />
        </AuthProvider>
      </MemoryRouter>
    );

    const passwordInput = screen.getByPlaceholderText("Password");
    fireEvent.change(passwordInput, { target: { value: "password123" } });

    expect(passwordInput.value).toBe("password123");
  });

  it("should handle successful login", async () => {
    const mockResponse = {
      message: "Login successful",
      accessToken: "token-123",
      user: { id: "user-123", username: "testuser", role: "client" },
    };

    login.mockResolvedValue(mockResponse);

    render(
      <MemoryRouter>
        <AuthProvider>
          <ClientLogin />
        </AuthProvider>
      </MemoryRouter>
    );

    const usernameInput = screen.getByPlaceholderText("Username");
    const passwordInput = screen.getByPlaceholderText("Password");
    const submitButton = screen.getByText("LOG IN");

    fireEvent.change(usernameInput, { target: { value: "testuser" } });
    fireEvent.change(passwordInput, { target: { value: "password123" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith("testuser", "password123", "client");
    });

    await waitFor(
      () => {
        expect(mockNavigate).toHaveBeenCalledWith("/", { replace: true });
      },
      { timeout: 1000 }
    );
  });

  it("should handle login error", async () => {
    login.mockRejectedValue(new Error("Invalid credentials"));

    render(
      <MemoryRouter>
        <AuthProvider>
          <ClientLogin />
        </AuthProvider>
      </MemoryRouter>
    );

    const usernameInput = screen.getByPlaceholderText("Username");
    const passwordInput = screen.getByPlaceholderText("Password");
    const submitButton = screen.getByText("LOG IN");

    fireEvent.change(usernameInput, { target: { value: "testuser" } });
    fireEvent.change(passwordInput, { target: { value: "wrongpass" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(login).toHaveBeenCalled();
    });

    // Should show error toast
    await waitFor(() => {
      expect(screen.getByText(/Invalid Credentials/i)).toBeInTheDocument();
    });
  });

  it("should show link to trainer login", () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <ClientLogin />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText("Log in as Trainer")).toBeInTheDocument();
  });
});
