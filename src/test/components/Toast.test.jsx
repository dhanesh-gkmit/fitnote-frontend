import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import Toast from "../../components/Toast";

describe("Toast Component", () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should render success toast with correct message", () => {
    render(
      <Toast message="Success message" type="success" onClose={mockOnClose} />
    );

    expect(screen.getByText("Success message")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
  });

  it("should render error toast with correct message", () => {
    render(
      <Toast message="Error message" type="error" onClose={mockOnClose} />
    );

    expect(screen.getByText("Error message")).toBeInTheDocument();
  });

  it("should call onClose after 2 seconds", () => {
    render(
      <Toast message="Test message" type="success" onClose={mockOnClose} />
    );

    expect(mockOnClose).not.toHaveBeenCalled();

    // Advance timers by 2 seconds
    vi.advanceTimersByTime(2000);

    // onClose should be called immediately after timer advances
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("should have close button that calls onClose", () => {
    render(
      <Toast message="Test message" type="success" onClose={mockOnClose} />
    );

    const closeButton = screen.getByLabelText("Dismiss toast");
    closeButton.click();

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("should not crash if onClose is not provided", () => {
    render(<Toast message="Test message" type="success" />);

    const closeButton = screen.getByLabelText("Dismiss toast");
    expect(() => closeButton.click()).not.toThrow();
  });

  it("should apply correct styles for success type", () => {
    const { container } = render(
      <Toast message="Success" type="success" onClose={mockOnClose} />
    );

    const toast = container.querySelector('[role="status"]');
    expect(toast.className).toContain("bg-green-600/10");
    expect(toast.className).toContain("border-green-500");
    expect(toast.className).toContain("text-green-300");
  });

  it("should apply correct styles for error type", () => {
    const { container } = render(
      <Toast message="Error" type="error" onClose={mockOnClose} />
    );

    const toast = container.querySelector('[role="status"]');
    expect(toast.className).toContain("bg-red-600/10");
    expect(toast.className).toContain("border-red-500");
    expect(toast.className).toContain("text-red-300");
  });

  it("should default to error type when type is not provided", () => {
    const { container } = render(
      <Toast message="Default" onClose={mockOnClose} />
    );

    const toast = container.querySelector('[role="status"]');
    expect(toast.className).toContain("bg-red-600/10");
  });
});
