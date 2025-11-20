import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { login, logout, getMe } from "../../services/authService";
import API from "../../api";

// Mock the API module
vi.mock("../../api", () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

describe("authService", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe("login", () => {
    it("should successfully login and store tokens", async () => {
      const mockResponse = {
        data: {
          message: "Login successful",
          accessToken: "test-token-123",
          user: { id: "user-123", username: "testuser", role: "client" },
        },
      };

      API.post.mockResolvedValue(mockResponse);

      const result = await login("testuser", "password123", "client");

      expect(API.post).toHaveBeenCalledWith("/auth/login", {
        username: "testuser",
        password: "password123",
        role: "client",
      });

      expect(localStorage.getItem("token")).toBe("test-token-123");
      expect(localStorage.getItem("accessToken")).toBe("test-token-123");
      expect(JSON.parse(localStorage.getItem("user"))).toEqual(
        mockResponse.data.user
      );
      expect(result).toEqual(mockResponse.data);
    });

    it("should handle login without accessToken", async () => {
      const mockResponse = {
        data: {
          message: "Login failed",
          user: null,
        },
      };

      API.post.mockResolvedValue(mockResponse);

      const result = await login("testuser", "wrongpass", "client");

      expect(localStorage.getItem("token")).toBeNull();
      expect(result).toEqual(mockResponse.data);
    });

    it("should handle login errors", async () => {
      const error = new Error("Network error");
      API.post.mockRejectedValue(error);

      await expect(login("testuser", "password", "client")).rejects.toThrow(
        "Network error"
      );
    });
  });

  describe("logout", () => {
    it("should clear localStorage and call logout endpoint", async () => {
      localStorage.setItem("token", "test-token");
      localStorage.setItem("accessToken", "test-token");
      localStorage.setItem("user", JSON.stringify({ id: "user-123" }));

      API.post.mockResolvedValue({ data: { msg: "Logged out successfully" } });

      await logout();

      expect(API.post).toHaveBeenCalledWith("/auth/logout");
      expect(localStorage.getItem("token")).toBeNull();
      expect(localStorage.getItem("accessToken")).toBeNull();
      expect(localStorage.getItem("user")).toBeNull();
    });

    it("should clear localStorage even if API call fails", async () => {
      localStorage.setItem("token", "test-token");
      localStorage.setItem("user", JSON.stringify({ id: "user-123" }));

      API.post.mockRejectedValue(new Error("Network error"));

      await logout();

      expect(localStorage.getItem("token")).toBeNull();
      expect(localStorage.getItem("user")).toBeNull();
    });
  });

  describe("getMe", () => {
    it("should fetch and return user data", async () => {
      const mockUser = {
        id: "user-123",
        username: "testuser",
        role: "client",
        _id: "user-123",
      };

      API.get.mockResolvedValue({
        data: {
          user: mockUser,
        },
      });

      const result = await getMe();

      expect(API.get).toHaveBeenCalledWith("/auth/me");
      expect(result).toEqual(mockUser);
    });

    it("should handle API errors", async () => {
      const error = new Error("Unauthorized");
      API.get.mockRejectedValue(error);

      await expect(getMe()).rejects.toThrow("Unauthorized");
    });
  });
});
