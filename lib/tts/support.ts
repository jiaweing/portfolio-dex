/**
 * Whether this browser should try the in-browser voice model, checked before
 * anything is downloaded. WebGPU is checked later, inside the worker; without
 * it the model runs on WebAssembly, which needs SIMD to be quick enough.
 */

/** The smallest module using a SIMD instruction (from wasm-feature-detect) */
const SIMD_PROBE = new Uint8Array([
  0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8,
  0, 65, 0, 253, 15, 253, 98, 11,
]);

/** Below this many GB of device memory the model and page do not both fit */
const MIN_MEMORY_GB = 4;

interface NetworkNavigator {
  connection?: { saveData?: boolean };
  deviceMemory?: number;
  userAgentData?: { mobile?: boolean };
}

const PHONE_UA = /Android|iPhone|iPod/i;

export type NeuralBlocker =
  | "no-worker"
  | "no-wasm-simd"
  | "save-data"
  | "low-memory";

function hasWasmSimd() {
  try {
    return (
      typeof WebAssembly === "object" && WebAssembly.validate(SIMD_PROBE)
    );
  } catch {
    return false;
  }
}

/**
 * Whether the model may use WebGPU here. Phones stay on the CPU copy: the
 * WebGPU copy is 325 MB against 92 MB, more than a phone tab should download
 * and hold in memory.
 */
export function gpuAllowed() {
  const nav = navigator as unknown as NetworkNavigator;
  return !(nav.userAgentData?.mobile ?? PHONE_UA.test(navigator.userAgent));
}

/** Why the model should not run here, or null when it may */
export function neuralBlocker(): NeuralBlocker | null {
  if (typeof Worker === "undefined" || typeof AudioContext === "undefined") {
    return "no-worker";
  }
  if (!hasWasmSimd()) return "no-wasm-simd";
  const nav = navigator as unknown as NetworkNavigator;
  if (nav.connection?.saveData) return "save-data";
  if (nav.deviceMemory !== undefined && nav.deviceMemory < MIN_MEMORY_GB) {
    return "low-memory";
  }
  return null;
}
