import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// Mock axios - must use hoisted factory function
vi.mock("axios", () => {
  const mockUseRequest = vi.fn();
  const mockUseResponse = vi.fn();
  const mockCreate = vi.fn(() => ({
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    interceptors: {
      request: { use: mockUseRequest },
      response: { use: mockUseResponse },
    },
  }));

  return {
    default: {
      create: mockCreate,
    },
  };
});

// Import API after mocking
import axios from "axios";
import API from "../api";

describe("API Configuration", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it("should create API instance", () => {
    // API instance should exist and have expected methods
    expect(API).toBeDefined();
    expect(typeof API.get).toBe("function");
    expect(typeof API.post).toBe("function");
  });

  it("should have interceptors configured", () => {
    expect(API.interceptors).toBeDefined();
    expect(API.interceptors.request).toBeDefined();
    expect(API.interceptors.response).toBeDefined();
  });

  it("should have request interceptor use function", () => {
    expect(typeof API.interceptors.request.use).toBe("function");
  });

  it("should have response interceptor use function", () => {
    expect(typeof API.interceptors.response.use).toBe("function");
  });
});
