/**
 * Core Type Definitions for viem-multicall-optimizer
 * Compatible with KiteAI x402 Protocol Specifications (eip155:2368)
 */

export interface X402PaymentRequirement {
  scheme: "x402";
  network: "kite-testnet" | "kite-mainnet";
  chainId: number; // 2368 for Kite Testnet
  payee: string;
  amount: bigint;
  tokenAddress: string;
  nonce: string;
  expiry: number;
}

export interface X402Receipt {
  receiptId: string;
  payer: string;
  payee: string;
  amount: bigint;
  signature: string;
  timestamp: number;
  blockNumber?: number;
}

export interface AgentConfig {
  agentId: string;
  accountAddress: string;
  rpcEndpoint: string;
  settlementThreshold: bigint;
  timeoutMs: number;
}

export interface ExecutionRecord {
  id: string;
  status: "PENDING" | "VERIFIED" | "FAILED";
  timestamp: number;
  payloadDigest: string;
  receipt?: X402Receipt;
}

/**
 * Returns true when a payment requirement can no longer be settled.
 * A requirement is considered expired at the exact boundary (`expiry <= now`).
 */
export function isPaymentRequirementExpired(
  requirement: Pick<X402PaymentRequirement, "expiry">,
  now: number = Date.now(),
): boolean {
  return requirement.expiry <= now;
}

// Boundary assertion: expiry is inclusive on the expired side.
if (typeof process !== "undefined" && process.env?.NODE_ENV === "test") {
  const now = 1_700_000_000_000;
  if (!isPaymentRequirementExpired({ expiry: now }, now)) {
    throw new Error("isPaymentRequirementExpired: expiry === now must be expired");
  }
  if (isPaymentRequirementExpired({ expiry: now + 1 }, now)) {
    throw new Error("isPaymentRequirementExpired: expiry > now must remain active");
  }
  if (!isPaymentRequirementExpired({ expiry: now - 1 }, now)) {
    throw new Error("isPaymentRequirementExpired: expiry < now must be expired");
  }
  if (isPaymentRequirementExpired({ expiry: now - 1 }, now - 1)) {
    throw new Error("isPaymentRequirementExpired: expiry === now-1 must remain active at now-1");
  }
}
