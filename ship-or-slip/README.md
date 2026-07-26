# ShipOrSlip

> Stake XLM against your personal dev commitments on Stellar testnet. Ship it or slip it.

**ShipOrSlip** is the frontend MVP for a bigger accountability tool: developers stake XLM against personal commitments (e.g. "ship 5 commits this week", "finish the API by Friday"). If you ship, you can reclaim. If you slip, the stake is locked.

This submission is **Level 1 / White Belt** for the Stellar Journey to Mastery challenge — frontend-only, no smart contracts or backend oracle.

## v2 Roadmap (not in this submission)

- **Soroban vault contract** — locked funds with time-bound release conditions
- **GitHub-commit oracle** — backend service that verifies commit activity and triggers auto-payouts
- **Commitment lifecycle** — create → active → verified/completed with on-chain proof

## Tech Stack

- React 18 + Vite
- `@stellar/freighter-api` — wallet connection via Freighter browser extension
- `@stellar/stellar-sdk` — transaction building, signing, and submission to Horizon testnet
- Tailwind CSS (dark space theme)

## Setup

1. **Install dependencies**
   ```bash
   cd ship-or-slip/ship-or-slip
   npm install
   ```

2. **Run dev server**
   ```bash
   npm run dev
   ```

3. **Freighter setup**
   - Install the [Freighter](https://freighter.app/) browser extension
   - Switch to **Stellar Testnet** in Freighter settings
   - Fund your testnet account via Friendbot (button appears when balance is 0)

4. Open `http://localhost:5173` and connect your wallet.

## Project Structure

```
src/
  main.jsx              Entry point
  App.jsx               Root component, all state management
  index.css             Tailwind directives + global styles
  lib/
    stellar.js          Freighter + Horizon + transaction logic
  components/
    WalletPanel.jsx     Connect/disconnect + balance display
    CommitmentForm.jsx  Stake form (commitment text + amount)
    CommitmentList.jsx  Active commitments with "Mark as Done"
    TxResult.jsx        Transaction pending/success/error feedback
```

## Screenshots

### Wallet Connected
![Wallet Connected](screenshots/wallet-connected.png)

### Balance Displayed
![Balance Displayed](screenshots/balance-displayed.png)

### Successful Transaction
![Successful Transaction](screenshots/transaction-success.png)

### Transaction Result
![Transaction Result](screenshots/transaction-result.png)
