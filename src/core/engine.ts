import crypto from "crypto";
import { AgentConfig, ExecutionRecord, X402Receipt } from "../types";
import { X402PaymentHandler } from "../x402/client";

/**
 * ViemMulticallOptimizer
 * High-Throughput Batch Query Optimizer & Contract Multicall Pipeline
 *
 * Coordinates batched contract queries on the Kite Network (chainId: 2368) and
 * tracks each submitted operation as an {@link ExecutionRecord}. Records are
 * kept in-memory for the lifetime of the instance and keyed by a generated
 * operation id.
 *
 * Typical lifecycle:
 * 1. Construct with an {@link AgentConfig} and the agent's signing private key.
 * 2. Call {@link initialize} once to log readiness for the configured agent.
 * 3. Submit payloads via {@link processOperation}, optionally attaching an
 *    {@link X402Receipt} to mark the operation as verified.
 * 4. Inspect individual records with {@link getRecord} or aggregate counts with
 *    {@link getStats}.
 */
export class ViemMulticallOptimizer {
  private readonly config: AgentConfig;
  private readonly records: Map<string, ExecutionRecord> = new Map();
  private readonly paymentHandler: X402PaymentHandler;

  /**
   * Creates a new optimizer instance.
   *
   * @param config - Agent configuration, including the agent id and account address.
   * @param privateKey - Private key used to initialize the x402 payment handler.
   * @throws {TypeError} If `config` is null/non-object or `privateKey` is not a
   *   non-empty string.
   */
  constructor(config: AgentConfig, privateKey: string) {
    if (config === null || typeof config !== "object") {
      throw new TypeError("ViemMulticallOptimizer requires a non-null config object");
    }

    if (typeof privateKey !== "string" || privateKey.length === 0) {
      throw new TypeError("ViemMulticallOptimizer requires a non-empty privateKey string");
    }

    this.config = config;
    this.paymentHandler = new X402PaymentHandler(privateKey, config.accountAddress);
  }

  /**
   * Logs that the optimizer is ready to process operations for the configured
   * agent on the Kite Network. Safe to call multiple times; performs no state
   * mutation beyond the readiness log.
   */
  public initialize(): void {
    console.log(`[ViemMulticallOptimizer] Initialized for agent ${this.config.agentId} on Kite Network (chainId: 2368)`);
  }

  /**
   * Serializes a payload, derives its SHA-256 digest, and stores a new
   * execution record.
   *
   * The record status is `"VERIFIED"` when a receipt is supplied and
   * `"PENDING"` otherwise. The generated id has the form `op_<16 hex chars>`.
   *
   * @param payload - Non-null, JSON-serializable object describing the operation.
   * @param receipt - Optional x402 receipt proving payment for the operation.
   * @returns The newly created execution record.
   * @throws {TypeError} If `payload` is null/non-object, cannot be serialized to
   *   JSON, or serializes to `undefined`.
   */
  public processOperation(payload: Record<string, unknown>, receipt?: X402Receipt): ExecutionRecord {
    const payloadStr = this.serializePayload(payload);

    const id = `op_${crypto.randomBytes(8).toString("hex")}`;
    const digest = crypto.createHash("sha256").update(payloadStr).digest("hex");

    const record: ExecutionRecord = {
      id,
      status: receipt ? "VERIFIED" : "PENDING",
      timestamp: Date.now(),
      payloadDigest: digest,
      receipt,
    };

    this.records.set(id, record);
    return record;
  }

  /**
   * Validates and JSON-serializes an operation payload.
   *
   * @param payload - Non-null, JSON-serializable object describing the operation.
   * @returns The serialized payload string.
   * @throws {TypeError} If `payload` is null/non-object, cannot be serialized to
   *   JSON, or serializes to `undefined`.
   */
  private serializePayload(payload: Record<string, unknown>): string {
    if (payload === null || typeof payload !== "object") {
      throw new TypeError("processOperation requires a non-null payload object");
    }

    let payloadStr: string;
    try {
      payloadStr = JSON.stringify(payload);
    } catch (err) {
      throw new TypeError(`processOperation payload is not serializable: ${(err as Error).message}`);
    }

    if (typeof payloadStr !== "string") {
      throw new TypeError("processOperation payload serialized to undefined");
    }

    return payloadStr;
  }

  /**
   * Looks up a previously stored execution record by its operation id.
   *
   * @param id - Non-empty operation id (e.g. `op_1a2b3c4d5e6f7a8b`).
   * @returns The matching record, or `undefined` if no record exists for `id`.
   * @throws {TypeError} If `id` is not a non-empty string.
   */
  public getRecord(id: string): ExecutionRecord | undefined {
    if (typeof id !== "string" || id.length === 0) {
      throw new TypeError("getRecord requires a non-empty string id");
    }

    return this.records.get(id);
  }

  /**
   * Computes aggregate counts across all stored execution records.
   *
   * @returns An object with `totalRecords` (all stored records) and
   *   `verifiedCount` (records whose status is `"VERIFIED"`).
   */
  public getStats(): { totalRecords: number; verifiedCount: number } {
    let verified = 0;
    for (const rec of this.records.values()) {
      if (this.isVerified(rec)) verified++;
    }
    return { totalRecords: this.records.size, verifiedCount: verified };
  }

  /**
   * Returns whether a record has been marked as verified.
   *
   * @param record - The execution record to inspect.
   * @returns `true` when the record's status is `"VERIFIED"`.
   */
  private isVerified(record: ExecutionRecord): boolean {
    return record.status === "VERIFIED";
  }
}
