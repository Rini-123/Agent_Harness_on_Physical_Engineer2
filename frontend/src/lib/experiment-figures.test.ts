import { describe, expect, it } from "vitest";
import { demoExperiments } from "@/data/demo-experiments";
import {
  getExperimentDurationSummary,
  getExperimentStatusSummary,
} from "@/lib/experiment-figures";

describe("experiment figure calculations", () => {
  it("counts all supported statuses from the fixture", () => {
    expect(getExperimentStatusSummary(demoExperiments)).toEqual([
      { status: "queued", count: 2 },
      { status: "running", count: 2 },
      { status: "completed", count: 4 },
      { status: "failed", count: 2 },
      { status: "cancelled", count: 2 },
    ]);
  });

  it("includes only finite non-negative duration values", () => {
    const summary = getExperimentDurationSummary([
      { ...demoExperiments[0], durationMs: 1000 },
      { ...demoExperiments[1], durationMs: 2500 },
      { ...demoExperiments[2], durationMs: null },
      { ...demoExperiments[3], durationMs: -100 },
      { ...demoExperiments[4], durationMs: Number.NaN },
      { ...demoExperiments[5], durationMs: Number.POSITIVE_INFINITY },
    ]);

    expect(summary).toEqual({
      items: [
        { id: "EXP-101", name: "Vision baseline", durationMs: 1000 },
        { id: "EXP-102", name: "Prompt routing", durationMs: 2500 },
      ],
      includedCount: 2,
      excludedCount: 4,
    });
  });

  it("reports unavailable durations without treating them as zero", () => {
    expect(
      getExperimentDurationSummary([
        { ...demoExperiments[0], durationMs: null },
        { ...demoExperiments[1], durationMs: undefined },
      ]),
    ).toEqual({
      items: [],
      includedCount: 0,
      excludedCount: 2,
    });
  });

  it("includes zero as a valid duration", () => {
    const summary = getExperimentDurationSummary([
      { ...demoExperiments[0], durationMs: 0 },
    ]);

    expect(summary).toEqual({
      items: [
        {
          id: "EXP-101",
          name: "Vision baseline",
          durationMs: 0,
        },
      ],
      includedCount: 1,
      excludedCount: 0,
    });
  });

  it("returns zero counts for an empty status dataset", () => {
    expect(getExperimentStatusSummary([])).toEqual([
      { status: "queued", count: 0 },
      { status: "running", count: 0 },
      { status: "completed", count: 0 },
      { status: "failed", count: 0 },
      { status: "cancelled", count: 0 },
    ]);
  });
});
