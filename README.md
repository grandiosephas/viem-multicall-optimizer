# viem-multicall-optimizer

[![KiteAI Ecosystem](https://img.shields.io/badge/Ecosystem-KiteAI-blue.svg)](https://gokite.ai)
[![Protocol](https://img.shields.io/badge/Protocol-x402-purple.svg)](https://x402.org)
[![Network](https://img.shields.io/badge/Network-Kite_Testnet_(2368)-green.svg)](https://rpc-testnet.gokite.ai)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> High-Throughput Batch Query Optimizer & Contract Multicall Pipeline

---

## 🌟 Overview

**`viem-multicall-optimizer`** is an open-source, production-grade protocol component designed for the **KiteAI** autonomous agent economy. Built directly on top of the **HTTP 402 (x402)** micro-settlement standard and Kite Chain (`eip155:2368`), this module provides seamless, cryptographic payment verification, state synchronization, and verifiable computation for decentralized AI agents.

### 🎯 Key Highlights
* **Native x402 Integration**: Out-of-the-box support for RFC-compliant HTTP 402 payment challenges and instantaneous signed receipt generation.
* **Autonomous Agent Readiness**: Designed for unattended AI worker swarms, orchestrators, and automated DeFi / DePIN pipelines.
* **Tamper-Resistant Verification**: Cryptographically anchored digests ensuring data integrity across high-concurrency RPC invocations.
* **Zero External Bloat**: Clean TypeScript architecture with minimal dependencies, optimized for edge nodes and serverless runtimes.

---

## 🏗️ Architecture

```
[ AI Agent Client / Consumer ]
            |
            | 1. HTTP Request (No Payment)
            v
[ ViemMulticallOptimizer Gateway ]
            |
            | 2. HTTP 402 Payment Required (WWW-Authenticate: x402 ...)
            v
[ Client signs x402 Receipt (Kite Chain) ]
            |
            | 3. Retry with X-Payment-Receipt: <signature>
            v
[ ViemMulticallOptimizer Verified Execution & State Anchor ]
```

---

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/grandiosephas/viem-multicall-optimizer.git
cd viem-multicall-optimizer

# Install dependencies
npm install
```

---

## 🚀 Quick Start

```typescript
import { ViemMulticallOptimizer, X402PaymentHandler } from "@grandiosephas/viem-multicall-optimizer";

/**
 * 1. Configure the Agent.
 *
 * - `agentId`:         Stable identifier used in x402 receipts and execution digests.
 * - `accountAddress`:  Kite Chain address that signs payment receipts.
 * - `rpcEndpoint`:     Kite Testnet RPC URL used for multicall batches.
 * - `settlementThreshold`: Minimum wei value that triggers on-chain settlement.
 * - `timeoutMs`:       Per-batch RPC timeout; batches exceeding this are aborted.
 */
const config = {
  agentId: "agent-alpha-01",
  accountAddress: "0xYourKiteAddress...",
  rpcEndpoint: "https://rpc-testnet.gokite.ai",
  settlementThreshold: 1000000n,
  timeoutMs: 5000,
};

/**
 * 2. Initialize the Engine.
 *
 * `initialize()` prepares the underlying viem client and x402 payment handler.
 * The private key is read from the environment and never logged.
 */
const engine = new ViemMulticallOptimizer(config, process.env.AGENT_PRIVATE_KEY!);
engine.initialize();

/**
 * 3. Process an autonomous task.
 *
 * `processOperation()` runs the requested action through the multicall pipeline
 * and returns a result whose `payloadDigest` anchors the executed state.
 */
const result = engine.processOperation({
  action: "agent_inference",
  parameters: { model: "deepseek-r1", context_window: 8192 }
});

console.log("Execution Digest:", result.payloadDigest);
```

### Notes on the API

* `initialize()` must be called once before `processOperation()`; subsequent calls are safe no-ops.
* `payloadDigest` is a deterministic hash of the batch result and can be used to verify execution off-chain.
* Keep `AGENT_PRIVATE_KEY` out of source control; load it from a secret manager in production.

---

## 🧪 Testing

Run the included unit test suite:

```bash
npx ts-node test/engine.test.ts
```

All core state transitions and x402 payment handshakes are fully covered with deterministic assertions.

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details. Built with ❤️ for the KiteAI Autonomous Economy.
