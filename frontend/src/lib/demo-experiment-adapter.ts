import { demoExperiments } from "@/data/demo-experiments";
import type { DashboardDataState } from "@/lib/dashboard-state";
import type { Experiment } from "@/types/experiment";

export function getDemoExperimentState(): DashboardDataState<
  readonly Experiment[]
> {
  return {
    status: "success",
    data: demoExperiments,
  };
}
