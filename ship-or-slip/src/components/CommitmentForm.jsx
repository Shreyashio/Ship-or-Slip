// CommitmentForm.jsx

export default function CommitmentForm({
  commitment, setCommitment,
  stakeAmount, setStakeAmount,
  balance, sending, onSubmit,
}) {
  const parsedAmount = parseFloat(stakeAmount) || 0
  const amountPositive = parsedAmount > 0
  const amountWithinBalance = parsedAmount <= Number(balance)
  const commitmentNotEmpty = commitment.trim().length > 0
  const canSubmit = commitmentNotEmpty && amountPositive && amountWithinBalance && !sending

  return (
    <div className="rounded-xl border border-space-600 bg-space-800 px-5 py-4">
      <p className="font-mono text-xs uppercase tracking-wider text-mist">Stake a Commitment</p>

      <div className="mt-3">
        <label className="block text-sm text-mist">What will you ship?</label>
        <input
          value={commitment}
          onChange={(e) => setCommitment(e.target.value)}
          placeholder='e.g. "ship 5 commits this week"'
          disabled={sending}
          className="mt-1 w-full rounded-lg border border-space-600 bg-space-900 px-3 py-2
            font-mono text-sm text-white placeholder:text-mist/50 focus:outline-none focus:ring-2
            focus:ring-stellarblue-500/50 disabled:opacity-60"
        />
      </div>

      <div className="mt-3">
        <label className="block text-sm text-mist">Stake amount (XLM)</label>
        <div className="mt-1 flex items-center gap-2">
          <input
            value={stakeAmount}
            onChange={(e) => setStakeAmount(e.target.value)}
            placeholder="0.00"
            inputMode="decimal"
            disabled={sending}
            className={`min-w-0 flex-1 rounded-lg border bg-space-900 px-3 py-2 font-mono text-sm text-white
              placeholder:text-mist/50 focus:outline-none focus:ring-2 disabled:opacity-60 ${
              stakeAmount && !amountPositive
                ? 'border-red-500/60 focus:ring-red-500/40'
                : stakeAmount && !amountWithinBalance
                  ? 'border-red-500/60 focus:ring-red-500/40'
                  : 'border-space-600 focus:ring-stellarblue-500/50'
            }`}
          />
          <span className="flex-shrink-0 font-mono text-sm text-mist">XLM</span>
        </div>
        {stakeAmount && !amountPositive && (
          <p className="mt-1 text-xs text-red-400">Amount must be greater than 0</p>
        )}
        {stakeAmount && amountPositive && !amountWithinBalance && (
          <p className="mt-1 text-xs text-red-400">
            Insufficient balance ({Number(balance).toLocaleString(undefined, { maximumFractionDigits: 7 })} XLM available)
          </p>
        )}
      </div>

      <button onClick={onSubmit} disabled={!canSubmit}
        className="mt-4 w-full rounded-lg bg-flare-500 px-4 py-2.5 text-sm font-bold text-space-950
          shadow-flareglow transition hover:bg-flare-400 disabled:cursor-not-allowed disabled:opacity-60">
        {sending ? 'Staking\u2026' : 'Lock It In'}
      </button>
    </div>
  )
}
