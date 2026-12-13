export const EXPERIMENT_STATUSES = [
  "queued",
  "running",
  "completed",
  "failed",
  "cancelled",
] as const;

export type ExperimentStatus = (typeof EXPERIMENT_STATUSES)[number];

export type ExperimentStatusFilter = "all" | ExperimentStatus;

export interface Experiment {
  id: string;
  name: string;
  status: ExperimentStatus;
  createdAt: string;
  durationMs?: number | null;
  model?: string | null;
  dataset?: string | null;
  description?: string | null;
}
