
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "./page";

describe("Dashboard section empty states", () => {
  it("shows an empty state when evaluation data is unavailable", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { name: "Evaluation results" }),
    ).toBeInTheDocument();

    expect(screen.getByText("No evaluation data yet")).toBeInTheDocument();

    expect(
      screen.getByText(
        "Verified scores and evaluation details will appear when approved results are available.",
      ),
    ).toBeInTheDocument();
  });

  it("shows an empty state when failure reports are unavailable", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { name: "Failure reports" }),
    ).toBeInTheDocument();

    expect(screen.getByText("No failure reports yet")).toBeInTheDocument();

    expect(
      screen.getByText(
        "Failure information and related run references will appear when supplied by a confirmed data source.",
      ),
    ).toBeInTheDocument();
  });

  it("shows an empty state when artifacts are unavailable", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { name: "Artifacts and logs" }),
    ).toBeInTheDocument();

    expect(screen.getByText("No artifacts to review")).toBeInTheDocument();

    expect(
      screen.getByText(
        "Artifact references and log availability will appear when verified evidence is provided.",
      ),
    ).toBeInTheDocument();
  });

  it("shows an empty state when verification data is unavailable", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { name: "Verification evidence" }),
    ).toBeInTheDocument();

    expect(screen.getByText("No verification data yet")).toBeInTheDocument();

    expect(
      screen.getByText(
        "Verification status and supporting evidence will appear when confirmed records are available.",
      ),
    ).toBeInTheDocument();
  });

  it("shows an empty state when task data is unavailable", () => {
    render(<Home />);

    expect(screen.getByRole("heading", { name: "Task monitoring" })).toBeInTheDocument();
    expect(screen.getByText("No task data yet")).toBeInTheDocument();
    expect(screen.getByText("Task identity and status will appear when an approved data source is connected.")).toBeInTheDocument();
  });

  it("shows an empty state when run data is unavailable", () => {
    render(<Home />);

    expect(screen.getByRole("heading", { name: "Execution progress" })).toBeInTheDocument();
    expect(screen.getByText("No run data yet")).toBeInTheDocument();
    expect(screen.getByText("Execution lifecycle and progress information will appear when confirmed run data is available.")).toBeInTheDocument();
  });

  it("preserves dashboard landmark and heading hierarchy", () => {
    render(<Home />);

    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Dashboard summary" }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Engineering overview.",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Monitor your project",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Task monitoring",
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        level: 4,
        name: "No task data yet",
      }),
    ).toBeInTheDocument();
  });

});
