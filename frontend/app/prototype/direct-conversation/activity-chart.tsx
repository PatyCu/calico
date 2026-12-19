// PROTOTYPE, throwaway. Tiny per-Direct Activity chart.

import { activity, activityChange } from "./mock-data";

export function ActivityChart({ height = 80 }: { height?: number }) {
  const max = Math.max(...activity.map((w) => w.prs + w.reviews + w.jira));
  const barW = 100 / activity.length;
  return (
    <figure className="pt-chart" aria-label="Weekly Activity for the last 10 weeks">
      <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" style={{ height }}>
        {activity.map((w, i) => {
          const total = w.prs + w.reviews + w.jira;
          const h = (total / max) * (height - 4);
          const flagged = activity.findIndex((x) => x.week === activityChange.from) <= i;
          return <rect key={w.week} x={i * barW + barW * 0.15} y={height - h} width={barW * 0.7} height={h} className={flagged ? "pt-bar flagged" : "pt-bar"} />;
        })}
      </svg>
      <figcaption>{activity[0].week} – {activity[activity.length - 1].week} · PRs merged + reviews + Jira resolved</figcaption>
    </figure>
  );
}
