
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
});
