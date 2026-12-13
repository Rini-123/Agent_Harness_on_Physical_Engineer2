import { useEffect, useRef, type MouseEvent } from "react";
import { StatusBadge } from "@/components/dashboard/status-badge";
import type { Experiment } from "@/types/experiment";

interface ExperimentDetailsProps {
  experiment: Experiment;
  onClose: () => void;
}

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Unavailable"
    : date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

function formatDuration(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Unavailable";
  }

  return `${(value / 1000).toFixed(1)} seconds`;
}

export function ExperimentDetails({
  experiment,
  onClose,
}: ExperimentDetailsProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function stopPropagation(event: MouseEvent<HTMLDivElement>) {
    event.stopPropagation();
  }

  return (
    <div className="details-backdrop" onMouseDown={onClose}>
      <div
        className="details-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="experiment-details-title"
        aria-describedby="experiment-details-description"
        onMouseDown={stopPropagation}
      >
        <div className="details-heading">
          <div>
            <p className="eyebrow">EXPERIMENT DETAILS</p>
            <h2 id="experiment-details-title">{experiment.name}</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close experiment details"
          >
            Close
          </button>
        </div>

        <p id="experiment-details-description" className="details-description">
          {experiment.description || "No description is available."}
        </p>

        <dl className="details-list">
          <div>
            <dt>Experiment ID</dt>
            <dd>{experiment.id}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <StatusBadge status={experiment.status} />
            </dd>
          </div>
          <div>
            <dt>Created</dt>
            <dd>{formatDate(experiment.createdAt)}</dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd>{formatDuration(experiment.durationMs)}</dd>
          </div>
          <div>
            <dt>Model</dt>
            <dd>{experiment.model || "Unavailable"}</dd>
          </div>
          <div>
            <dt>Dataset</dt>
            <dd>{experiment.dataset || "Unavailable"}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
