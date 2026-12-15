
import {
  EXPERIMENT_STATUSES,
  type Experiment,
  type ExperimentStatus,
} from "@/types/experiment";

export interface ExperimentStatusSummary {
  status: ExperimentStatus;
  count: number;
}

export interface ExperimentDurationItem {
  id: string;
  name: string;
  durationMs: number;
}

export interface ExperimentDurationSummary {
  items: ExperimentDurationItem[];
  includedCount: number;
  excludedCount: number;
}

export function getExperimentStatusSummary(
  experiments: readonly Experiment[],
): ExperimentStatusSummary[] {
  return EXPERIMENT_STATUSES.map((status) => ({
    status,
    count: experiments.filter(
      (experiment) => experiment.status === status,
    ).length,
  }));
}

export function getExperimentDurationSummary(
  experiments: readonly Experiment[],
): ExperimentDurationSummary {
  const items = experiments.flatMap((experiment) => {
    const duration = experiment.durationMs;

    if (
      typeof duration !== "number" ||
      !Number.isFinite(duration) ||
      duration < 0
    ) {
      return [];
    }

    return [{
      id: experiment.id,
      name: experiment.name,
      durationMs: duration,
    }];
  });

  return {
    items,
    includedCount: items.length,
    excludedCount: experiments.length - items.length,
  };
}
