import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PartialDataNotice,
} from "@/components/dashboard-ui-states";

describe("Dashboard UI states", () => {
  it("renders an accessible loading state", () => {
    render(<LoadingState label="Loading tasks" />);

    expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Loading tasks")).toBeInTheDocument();
    expect(
      screen.getByText("Please wait while this information loads."),
    ).toBeInTheDocument();
  });

  it("renders a safe error message as an alert", () => {
    render(
      <ErrorState
        state={{
          status: "error",
          userMessage: "The data source is unavailable.",
        }}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Unable to load data",
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "The data source is unavailable.",
    );
  });

  it("renders an informative empty state without a live announcement", () => {
    const { container } = render(
      <EmptyState title="No task data yet">
        Tasks will appear when a confirmed data source is connected.
      </EmptyState>,
    );

    expect(
      screen.getByRole("heading", { name: "No task data yet" }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        "Tasks will appear when a confirmed data source is connected.",
      ),
    ).toBeInTheDocument();

    expect(container.querySelector('[role="status"]')).not.toBeInTheDocument();
  });

  it("renders a partial-data notice as a status message", () => {
    render(
      <PartialDataNotice
        state={{
          status: "partial",
          data: [{ id: "demo-1" }],
          userNotice: "Some records may be missing.",
        }}
      />,
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "Some data may be missing",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "Some records may be missing.",
    );
  });
});
