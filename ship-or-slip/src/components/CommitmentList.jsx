// CommitmentList.jsx

export default function CommitmentList({ commitments, onMarkDone }) {
  if (commitments.length === 0) return null

  return (
    <div className="rounded-xl border border-space-600 bg-space-800 px-5 py-4">
      <p className="font-mono text-xs uppercase tracking-wider text-mist">Active Commitments</p>

      <ul className="mt-3 space-y-3">
        {commitments.map((c) => (
          <li key={c.id}
            className={`flex flex-col gap-2 rounded-lg border px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
              c.done
                ? 'border-flare-500/40 bg-flare-500/5'
                : 'border-space-600 bg-space-900'
            }`}>
            <div className="min-w-0 flex-1">
              <p className={`text-sm ${c.done ? 'text-flare-400 line-through' : 'text-white'}`}>
                {c.commitment}
              </p>
              <p className="mt-0.5 font-mono text-xs text-mist">
                {Number(c.amount).toLocaleString(undefined, { maximumFractionDigits: 7 })} XLM staked
              </p>
            </div>

            {!c.done ? (
              <button onClick={() => onMarkDone(c.id)}
                className="flex-shrink-0 rounded-lg border border-space-600 px-3 py-1.5 text-xs font-semibold
                  text-mist transition hover:border-flare-500 hover:text-flare-400">
                Mark as Done
              </button>
            ) : (
              <span className="flex-shrink-0 rounded-lg bg-flare-500/20 px-3 py-1.5 text-xs font-semibold text-flare-400">
                Completed
              </span>
            )}
          </li>
        ))}
      </ul>

      <p className="mt-3 text-[11px] text-mist/60">
        Self-reported for MVP — GitHub verification + auto-payout coming in v2
      </p>
    </div>
  )
}
