
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ExperimentDashboard } from "@/components/dashboard/experiment-dashboard";
import { demoExperiments } from "@/data/demo-experiments";

describe("ExperimentDashboard", () => {
  it("searches, filters, sorts, paginates, and opens details", async () => {
    const user = userEvent.setup();
    render(
      <ExperimentDashboard
        dataState={{ status: "success", data: demoExperiments }}
      />,
    );

    expect(screen.getByText("SYNTHETIC DEMO DATA")).toBeInTheDocument();
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Experiment status distribution",
      }),
    ).toBeInTheDocument();

    const search = screen.getByRole("searchbox", {
      name: "Search experiments",
    });
    await user.type(search, "EXP-101");
    expect(screen.getByText("EXP-101")).toBeInTheDocument();
    expect(screen.queryByText("EXP-102")).not.toBeInTheDocument();

    await user.clear(search);
    await user.selectOptions(
      screen.getByRole("combobox", { name: "Experiment status" }),
      "failed",
    );
    expect(screen.getAllByText("Failed").length).toBeGreaterThan(0);
    expect(screen.queryByText("EXP-101")).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Clear experiment status" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Sort by Experiment name" }),
    );

    const table = screen.getByRole("table", {
      name: "Synthetic experiment list",
    });
    expect(within(table).getAllByRole("row")[1]).toHaveTextContent(
      "A/B comparison",
    );

    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "View details for EXP-108" }),
    );
    expect(
      screen.getByRole("dialog", { name: "Retrieval sanity" }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Close experiment details" }),
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows no-results feedback and resets pagination when search or filters change", async () => {
    const user = userEvent.setup();
    render(
      <ExperimentDashboard
        dataState={{ status: "success", data: demoExperiments }}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Experiment status" }),
      "failed",
    );

    expect(screen.getByText("Page 1 of 1")).toBeInTheDocument();

    const search = screen.getByRole("searchbox", {
      name: "Search experiments",
    });
    await user.type(search, "no-such-experiment");

    expect(screen.getByText("No experiments match")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Try a different search or clear the selected status filter.",
      ),
    ).toBeInTheDocument();

    const emptyState = screen.getByRole("status");
    await user.click(
      within(emptyState).getByRole("button", {
        name: "Clear search and filters",
      }),
    );

    expect(screen.queryByText("No experiments match")).not.toBeInTheDocument();
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
  });

  it("contains dialog focus, closes with Escape, and restores focus to its trigger", async () => {
    const user = userEvent.setup();
    render(
      <ExperimentDashboard
        dataState={{ status: "success", data: demoExperiments }}
      />,
    );

    const trigger = screen.getByRole("button", {
      name: "View details for EXP-101",
    });
    await user.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Vision baseline" });
    const closeButton = within(dialog).getByRole("button", {
      name: "Close experiment details",
    });
    expect(closeButton).toHaveFocus();

    await user.tab();
    expect(closeButton).toHaveFocus();
    await user.tab({ shift: true });
    expect(closeButton).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("shows loading, error, empty, partial, and invalid states", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(
      <ExperimentDashboard dataState={{ status: "loading" }} />,
    );
    expect(screen.getByText("Loading experiments")).toBeInTheDocument();

    rerender(
      <ExperimentDashboard
        dataState={{
          status: "error",
          userMessage: "The data source is unavailable.",
        }}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "The data source is unavailable.",
    );

    expect(onRetry).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(
      <ExperimentDashboard dataState={{ status: "empty" }} />,
    );
    expect(screen.getByText("No experiments available")).toBeInTheDocument();

    rerender(
      <ExperimentDashboard
        dataState={{
          status: "partial",
          data: demoExperiments,
          userNotice: "Some experiment records may be missing.",
        }}
      />,
    );
    expect(
      screen.getByText("Some experiment records may be missing."),
    ).toBeInTheDocument();

    rerender(
      <ExperimentDashboard
        dataState={{ status: "success", data: [{ id: "invalid" }] }}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Invalid experiment data",
    );
  });
});
