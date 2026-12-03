import type { RoadmapMilestone, SkillAssessmentItem } from '../types/career';

export function ReadinessRingChart({
  score,
  tierLabel,
}: {
  score: number;
  tierLabel: string;
}) {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center w-36 h-36 shrink-0">
      <svg className="w-36 h-36 -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
        <defs>
          <linearGradient id="careeros-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="12"
        />
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="url(#careeros-ring-grad)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums font-display">
          {clamped}%
        </span>
        <span className="text-[11px] font-medium text-slate-500 max-w-[90px] leading-tight mt-0.5">
          {tierLabel}
        </span>
      </div>
    </div>
  );
}

export function SkillGapBarChart({ skills }: { skills: SkillAssessmentItem[] }) {
  return (
    <div className="space-y-3">
      {skills.map((item) => {
        const pct = Math.max(0, Math.min(100, item.score));
        const targetPct = Math.max(0, Math.min(100, item.targetScore));
        const meetsTarget = pct >= targetPct;

        return (
          <div key={item.id} className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 truncate pr-2">{item.skill}</span>
              <span className="font-mono tabular-nums text-slate-500 shrink-0">
                <strong className={meetsTarget ? 'text-emerald-600' : 'text-slate-900'}>
                  {pct}%
                </strong>{' '}
                / {targetPct}% target
              </span>
            </div>
            <div className="relative h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  meetsTarget ? 'bg-emerald-600' : 'bg-blue-600'
                }`}
                style={{ width: `${pct}%` }}
              />
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-purple-700/75"
                style={{ left: `${targetPct}%` }}
                title={`Target: ${targetPct}%`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function StageProgressChart({ roadmap }: { roadmap: RoadmapMilestone[] }) {
  const stages: Array<'Beginner' | 'Intermediate' | 'Advanced'> = [
    'Beginner',
    'Intermediate',
    'Advanced',
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {stages.map((stage) => {
        const items = roadmap.filter((r) => r.stage === stage);
        const done = items.filter((r) => r.completed).length;
        const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;

        return (
          <div
            key={stage}
            className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">{stage}</span>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {done}/{items.length}
              </span>
            </div>
            <div className="mt-3">
              <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    stage === 'Beginner'
                      ? 'bg-blue-600'
                      : stage === 'Intermediate'
                        ? 'bg-indigo-600'
                        : 'bg-purple-600'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs font-mono tabular-nums text-slate-600">{pct}%</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
