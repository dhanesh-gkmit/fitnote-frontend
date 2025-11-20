import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createClient,
  getSingleClient,
  removeClientFromSchedule,
  deleteClient,
} from "../../services/clientService";
import API from "../../api";

vi.mock("../../api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("clientService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("createClient", () => {
    it("should create client successfully", async () => {
      const mockResponse = {
        success: true,
        client: { _id: "client-123", full_name: "Test Client" },
      };
      API.post.mockResolvedValue({ data: mockResponse });

      const result = await createClient("trainer-123", {
        full_name: "Test Client",
      });

      expect(API.post).toHaveBeenCalledWith(
        "/api/trainers/trainer-123/clients",
        {
          full_name: "Test Client",
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it("should throw error if trainerId is missing", async () => {
      await expect(createClient(null, {})).rejects.toThrow(
        "trainerId is required"
      );
    });
  });

  describe("getSingleClient", () => {
    it("should fetch single client successfully", async () => {
      const mockClient = { _id: "client-123", full_name: "Test Client" };
      API.get.mockResolvedValue({ data: { client: mockClient } });

      const result = await getSingleClient("trainer-123", "client-123");

      expect(API.get).toHaveBeenCalledWith(
        "/api/trainers/trainer-123/clients/client-123"
      );
      expect(result.client).toEqual(mockClient);
    });

    it("should throw error if trainerId or clientId is missing", async () => {
      await expect(getSingleClient(null, "client-123")).rejects.toThrow(
        "trainerId and clientId are required"
      );
      await expect(getSingleClient("trainer-123", null)).rejects.toThrow(
        "trainerId and clientId are required"
      );
    });
  });

  describe("deleteClient", () => {
    it("should delete client successfully", async () => {
      const mockResponse = { success: true, message: "Client deleted" };
      API.delete.mockResolvedValue({ data: mockResponse });

      const result = await deleteClient("trainer-123", "client-123");

      expect(API.delete).toHaveBeenCalledWith(
        "/api/trainers/trainer-123/clients/client-123"
      );
      expect(result).toEqual(mockResponse);
    });

    it("should throw error if trainerId or clientId is missing", async () => {
      await expect(deleteClient(null, "client-123")).rejects.toThrow(
        "trainerId and clientId are required"
      );
    });
  });

  describe("removeClientFromSchedule", () => {
    it("should remove client from schedule successfully", async () => {
      const mockResponse = { success: true, message: "Client removed" };
      API.delete.mockResolvedValue({ data: mockResponse });

      const result = await removeClientFromSchedule(
        "trainer-123",
        "schedule-123",
        "client-123"
      );

      expect(API.delete).toHaveBeenCalledWith(
        "/api/trainers/trainer-123/schedules/schedule-123/clients/client-123"
      );
      expect(result).toEqual(mockResponse);
    });

    it("should throw error if any parameter is missing", async () => {
      await expect(
        removeClientFromSchedule(null, "schedule-123", "client-123")
      ).rejects.toThrow("trainerId, scheduleId and clientId are required");
    });
  });
});
