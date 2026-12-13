import type { Metadata } from "next";
import { ExperimentDashboard } from "@/components/dashboard/experiment-dashboard";
import { getDemoExperimentState } from "@/lib/demo-experiment-adapter";

export const metadata: Metadata = {
  title: "Experiments | PLE Vanguard",
  description:
    "Filterable synthetic experiment dashboard for PLE Vanguard frontend development.",
};

export default function ExperimentsPage() {
  return <ExperimentDashboard dataState={getDemoExperimentState()} />;
}
