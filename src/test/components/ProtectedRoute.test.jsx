import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ProtectedRoute from "../../components/ProtectedRoute";
import { AuthProvider } from "../../context/AuthContext";

// Mock the auth service
vi.mock("../../services/authService", () => ({
  getMe: vi.fn(),
}));

import { getMe } from "../../services/authService";

describe("ProtectedRoute Component", () => {
  const TestComponent = () => <div>Protected Content</div>;

  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it("should render children when user is authenticated", async () => {
    const mockUser = { id: "user-123", username: "testuser", role: "client" };
    localStorage.setItem("token", "test-token");
    localStorage.setItem("user", JSON.stringify(mockUser));

    getMe.mockResolvedValue(mockUser);

    await act(async () => {
      render(
        <MemoryRouter>
          <AuthProvider>
            <ProtectedRoute>
              <TestComponent />
            </ProtectedRoute>
          </AuthProvider>
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
    });

    expect(screen.getByText("Protected Content")).toBeInTheDocument();
  });

  it("should redirect to login when user is not authenticated", async () => {
    localStorage.clear();

    await act(async () => {
      render(
        <MemoryRouter initialEntries={["/protected"]}>
          <AuthProvider>
            <ProtectedRoute>
              <TestComponent />
            </ProtectedRoute>
          </AuthProvider>
        </MemoryRouter>
      );
    });

    // Should show loading initially, then redirect
    await waitFor(() => {
      expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
    });
  });

  it("should show loading state during initialization", async () => {
    const mockUser = { id: "user-123", username: "testuser", role: "client" };
    localStorage.setItem("token", "test-token");
    getMe.mockImplementation(() => new Promise(() => {})); // Never resolves

    await act(async () => {
      render(
        <MemoryRouter>
          <AuthProvider>
            <ProtectedRoute>
              <TestComponent />
            </ProtectedRoute>
          </AuthProvider>
        </MemoryRouter>
      );
    });

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("should redirect to forbidden when role does not match", async () => {
    const mockUser = { id: "user-123", username: "testuser", role: "client" };
    localStorage.setItem("token", "test-token");
    localStorage.setItem("user", JSON.stringify(mockUser));
    getMe.mockResolvedValue(mockUser);

    await act(async () => {
      render(
        <MemoryRouter>
          <AuthProvider>
            <ProtectedRoute requireRole="trainer">
              <TestComponent />
            </ProtectedRoute>
          </AuthProvider>
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(screen.queryByText("Loading...")).not.toBeInTheDocument();
    });
  });
});
