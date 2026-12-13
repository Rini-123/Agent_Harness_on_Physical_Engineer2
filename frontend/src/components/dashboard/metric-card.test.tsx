import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MetricCard } from "@/components/dashboard/metric-card";

describe("MetricCard", () => {
  it("renders unavailable values safely", () => {
    render(
      <MetricCard
        label="Experiment count"
        value={null}
        detail="Synthetic records"
      />,
    );

    expect(
      screen.getByLabelText("Experiment count: Unavailable"),
    ).toBeInTheDocument();
    expect(screen.getByText("UNAVAILABLE")).toBeInTheDocument();
  });
});
