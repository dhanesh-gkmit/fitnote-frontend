import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  fetchAssignedWorkouts,
  fetchAssignedDiets,
  fetchPastWorkouts,
  submitWorkoutReport,
} from "../../services/clientDataService";
import API from "../../api";

vi.mock("../../api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe("clientDataService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("fetchAssignedWorkouts", () => {
    it("should fetch assigned workouts successfully", async () => {
      const mockWorkouts = {
        workouts: [
          { _id: "1", workout: { name: "Workout 1" }, day: "Monday" },
          { _id: "2", workout: { name: "Workout 2" }, day: "Tuesday" },
        ],
      };

      API.get.mockResolvedValue({ data: mockWorkouts });

      const result = await fetchAssignedWorkouts("client-123");

      expect(API.get).toHaveBeenCalledWith(
        "/api/clients/client-123/assigned-workouts"
      );
      expect(result).toEqual(mockWorkouts);
    });

    it("should throw error if clientId is missing", async () => {
      await expect(fetchAssignedWorkouts(null)).rejects.toThrow(
        "clientId is required"
      );
      await expect(fetchAssignedWorkouts(undefined)).rejects.toThrow(
        "clientId is required"
      );
    });

    it("should handle API errors", async () => {
      const error = new Error("Not found");
      API.get.mockRejectedValue(error);

      await expect(fetchAssignedWorkouts("client-123")).rejects.toThrow(
        "Not found"
      );
    });
  });

  describe("fetchAssignedDiets", () => {
    it("should fetch assigned diets successfully", async () => {
      const mockDiets = {
        diets: [
          { _id: "1", name: "Diet 1", items: [] },
          { _id: "2", name: "Diet 2", items: [] },
        ],
      };

      API.get.mockResolvedValue({ data: mockDiets });

      const result = await fetchAssignedDiets("client-123");

      expect(API.get).toHaveBeenCalledWith(
        "/api/clients/client-123/assigned-diets"
      );
      expect(result).toEqual(mockDiets);
    });

    it("should throw error if clientId is missing", async () => {
      await expect(fetchAssignedDiets(null)).rejects.toThrow(
        "clientId is required"
      );
    });
  });

  describe("fetchPastWorkouts", () => {
    it("should fetch past workouts successfully", async () => {
      const mockHistory = {
        history: [
          {
            _id: "1",
            workout_name: "Workout 1",
            performed_date: "2024-01-01",
            exerciseLogs: [],
          },
        ],
      };

      API.get.mockResolvedValue({ data: mockHistory });

      const result = await fetchPastWorkouts("client-123");

      expect(API.get).toHaveBeenCalledWith(
        "/api/clients/client-123/workout-history"
      );
      expect(result).toEqual(mockHistory);
    });

    it("should throw error if clientId is missing", async () => {
      await expect(fetchPastWorkouts(null)).rejects.toThrow(
        "clientId is required"
      );
    });
  });

  describe("submitWorkoutReport", () => {
    it("should submit workout report successfully", async () => {
      const payload = {
        workoutId: "workout-123",
        performed_date: "2024-01-01",
        exercises: [
          {
            exerciseName: "Squat",
            attainedSets: 3,
            attainedWeights: [100, 110, 120],
            attainedReps: [10, 10, 8],
          },
        ],
      };

      const mockResponse = {
        success: true,
        message: "Workout saved and submitted to mentor",
        history: {
          _id: "history-123",
          workout_name: "Workout 1",
          performed_date: "2024-01-01",
        },
      };

      API.post.mockResolvedValue({ data: mockResponse });

      const result = await submitWorkoutReport("client-123", payload);

      expect(API.post).toHaveBeenCalledWith(
        "/api/clients/client-123/workout-report/submit",
        payload
      );
      expect(result).toEqual(mockResponse);
    });

    it("should throw error if clientId is missing", async () => {
      await expect(submitWorkoutReport(null, {})).rejects.toThrow(
        "clientId is required"
      );
    });

    it("should handle API errors", async () => {
      const error = new Error("Validation error");
      API.post.mockRejectedValue(error);

      await expect(
        submitWorkoutReport("client-123", { workoutId: "workout-123" })
      ).rejects.toThrow("Validation error");
    });
  });
});
