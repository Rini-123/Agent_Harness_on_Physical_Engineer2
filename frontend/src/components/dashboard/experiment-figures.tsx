import type { Experiment } from "@/types/experiment";
import {
  getExperimentDurationSummary,
  getExperimentStatusSummary,
} from "@/lib/experiment-figures";

interface ExperimentFiguresProps {
  experiments: readonly Experiment[];
}

function formatDuration(durationMs: number): string {
  return `${(durationMs / 1000).toFixed(1)}s`;
}

export function ExperimentFigures({
  experiments,
}: ExperimentFiguresProps) {
  const statusSummary = getExperimentStatusSummary(experiments);
  const durationSummary = getExperimentDurationSummary(experiments);

  const maxStatusCount = Math.max(
    1,
    ...statusSummary.map((item) => item.count),
  );

  const maxDuration = Math.max(
    1,
    ...durationSummary.items.map((item) => item.durationMs),
  );

  return (
    <section
      className="experiment-figures"
      aria-label="Synthetic experiment figures"
    >
      <div className="figure-warning" role="note">
        Synthetic demo data — not official competition results.
      </div>

      {/* Figure 1: Experiment status distribution */}
      <article className="figure-panel">
        <div className="figure-heading">
          <div>
            <p className="eyebrow">FIGURE 01</p>
            <h2>Experiment status distribution</h2>
          </div>

          <span className="data-note">Synthetic records</span>
        </div>

        <p className="figure-description">
          Count of validated experiment records grouped by status.
        </p>

        <div
          className="figure-bars"
          role="img"
          aria-label={statusSummary
            .map((item) => `${item.status}: ${item.count}`)
            .join(", ")}
        >
          {statusSummary.map((item) => (
            <div className="figure-bar-row" key={item.status}>
              <span className="figure-bar-label">{item.status}</span>

              <div className="figure-bar-track" aria-hidden="true">
                <div
                  className={`figure-bar-fill status-${item.status}`}
                  style={{
                    width: `${(item.count / maxStatusCount) * 100}%`,
                  }}
                />
              </div>

              <strong className="figure-bar-value">{item.count}</strong>
            </div>
          ))}
        </div>

        <p className="figure-summary">
          {experiments.length} validated records across{" "}
          {statusSummary.length} supported statuses.
        </p>
      </article>

      {/* Figure 2: Experiment duration comparison */}
      <article className="figure-panel">
        <div className="figure-heading">
          <div>
            <p className="eyebrow">FIGURE 02</p>
            <h2>Experiment duration comparison</h2>
          </div>

          <span className="data-note">Seconds</span>
        </div>

        <p className="figure-description">
          Available finite, non-negative durations from the synthetic
          experiment records.
        </p>

        {durationSummary.items.length > 0 ? (
          <div
            className="figure-bars duration-bars"
            role="img"
            aria-label={durationSummary.items
              .map(
                (item) =>
                  `${item.id}, ${item.name}: ${formatDuration(item.durationMs)}`,
              )
              .join("; ")}
          >
            {durationSummary.items.map((item) => (
              <div className="figure-bar-row" key={item.id}>
                <span className="figure-bar-label">
                  <span>{item.name}</span>
                </span>

                <div className="figure-bar-track" aria-hidden="true">
                  <div
                    className="figure-bar-fill duration-bar-fill"
                    style={{
                      width: `${(item.durationMs / maxDuration) * 100}%`,
                    }}
                  />
                </div>

                <strong className="figure-bar-value">
                  {formatDuration(item.durationMs)}
                </strong>
              </div>
            ))}
          </div>
        ) : (
          <p className="figure-empty">
            No valid duration values are available.
          </p>
        )}

        <p className="figure-summary">
          {durationSummary.includedCount} included;{" "}
          {durationSummary.excludedCount} unavailable or invalid duration
          values excluded. Missing values are not treated as zero.
        </p>
      </article>
    </section>
  );
}
