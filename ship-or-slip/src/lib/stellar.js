// All wallet + network logic for ShipOrSlip, separate from UI components.
// Network: Stellar TESTNET only.

import {
  isConnected,
  setAllowed,
  getAddress,
  signTransaction,
} from '@stellar/freighter-api'
import {
  Horizon,
  TransactionBuilder,
  Networks,
  Operation,
  Asset,
  BASE_FEE,
} from '@stellar/stellar-sdk'

export const HORIZON_TESTNET_URL = 'https://horizon-testnet.stellar.org'
export const FRIENDBOT_URL = 'https://friendbot.stellar.org'

// Fixed testnet vault address that receives staked XLM.
// Replace with your own testnet account before deploying.
export const VAULT_ADDRESS = 'GAXOLEEXEXRNOTYRAB44C3JVTP2HYX363HBU66TM424RODBJDKD7ABKJ'

const server = new Horizon.Server(HORIZON_TESTNET_URL)

// --- checkFreighterInstalled() ---
// Checks if the Freighter browser extension is installed.

export async function checkFreighterInstalled() {
  const result = await isConnected()
  return !result.error && result.isConnected !== undefined
}

// --- connectWallet() ---
// 3-step process: check Freighter installed -> request permission -> get public key.

export async function connectWallet() {
  const installed = await checkFreighterInstalled()
  if (!installed) {
    throw new Error(
      'Freighter wallet not found. Install the Freighter browser extension and refresh the page.'
    )
  }
  const access = await setAllowed()
  if (access.error) throw new Error(access.error)
  if (!access.isAllowed) {
    throw new Error('Permission to connect was denied in Freighter.')
  }
  const addressResult = await getAddress()
  if (addressResult.error) throw new Error(addressResult.error)
  return addressResult.address
}

// --- disconnectWallet() ---
// Freighter has no programmatic disconnect API; this is app-state-only.

export function disconnectWallet() {
  return true
}

// --- fetchXlmBalance(publicKey) ---
// Queries Horizon for native XLM balance. Returns "0" for unfunded accounts.

export async function fetchXlmBalance(publicKey) {
  try {
    const account = await server.loadAccount(publicKey)
    const native = account.balances.find((b) => b.asset_type === 'native')
    return native ? native.balance : '0'
  } catch (err) {
    if (err?.response?.status === 404) {
      return '0'
    }
    throw err
  }
}

// --- fundWithFriendbot(publicKey) ---
// Fetches testnet XLM from Friendbot for a new account.

export async function fundWithFriendbot(publicKey) {
  const res = await fetch(`${FRIENDBOT_URL}?addr=${encodeURIComponent(publicKey)}`)
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`Friendbot funding failed: ${body || res.statusText}`)
  }
  return res.json()
}

// --- sendStake(publicKey, amount, commitment) ---
// Builds a payment transaction sending `amount` XLM to the vault address,
// signs via Freighter, submits to Horizon. Returns { hash, ledger }.

export async function sendStake(publicKey, amount) {
  const sourceAccount = await server.loadAccount(publicKey)

  const txBuilder = new TransactionBuilder(sourceAccount, {
    fee: String(BASE_FEE),
    networkPassphrase: Networks.TESTNET,
  })

  txBuilder.addOperation(
    Operation.payment({
      destination: VAULT_ADDRESS,
      asset: Asset.native(),
      amount: String(amount),
    })
  )

  const transaction = txBuilder.setTimeout(60).build()
  const xdr = transaction.toXDR()

  const signResult = await signTransaction(xdr, {
    networkPassphrase: Networks.TESTNET,
  })

  // Freighter API v5: error is an object with a `.message` property
  if (signResult.error) {
    const msg =
      (typeof signResult.error === 'object' && signResult.error.message)
        ? signResult.error.message
        : String(signResult.error)
    throw new Error(msg)
  }

  if (!signResult.signedTxXdr) {
    throw new Error('Freighter did not return a signed transaction. Did you approve it?')
  }

  const signedTx = TransactionBuilder.fromXDR(signResult.signedTxXdr, Networks.TESTNET)

  let submitResult
  try {
    submitResult = await server.submitTransaction(signedTx)
  } catch (horizonErr) {
    // Extract Horizon result_codes for a meaningful error message
    const ops = horizonErr?.response?.data?.extras?.result_codes?.operations
    const tx = horizonErr?.response?.data?.extras?.result_codes?.transaction
    const detail = ops?.join(', ') || tx || horizonErr?.message || 'Transaction rejected by network'
    throw new Error(detail)
  }

  return { hash: submitResult.hash, ledger: submitResult.ledger }
}
