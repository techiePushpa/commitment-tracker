import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PlannerCard } from "@/components/landing/cards";

describe("PlannerCard", () => {
  it("starts with two of five routines complete", () => {
    render(<PlannerCard />);

    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
    expect(screen.getByText("2 of 5 promises kept")).toBeInTheDocument();
  });

  it("updates the task and progress when a routine is checked", () => {
    render(<PlannerCard />);
    const task = screen.getByRole("button", { name: /Deep work block/ });

    fireEvent.click(task);

    expect(task).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "60");
    expect(screen.getByText("3 of 5 promises kept")).toBeInTheDocument();
  });

  it("reduces progress when a completed routine is unchecked", () => {
    render(<PlannerCard />);
    const task = screen.getByRole("button", { name: /Journal for 10 minutes/ });

    fireEvent.click(task);

    expect(task).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "20");
    expect(screen.getByText("1 of 5 promises kept")).toBeInTheDocument();
  });
});
