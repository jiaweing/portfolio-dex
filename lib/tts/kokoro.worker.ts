/*
 * Runs the Kokoro voice model off the page's main thread. It loads only when
 * the page asks (the reader pressed play), on WebGPU when the browser has a
 * GPU adapter, else on WebAssembly. The files land in the browser's cache, so
 * later visits load from disk. Each "say" message gets back one clip.
 */
import { KokoroTTS } from "kokoro-js";
import {
  KOKORO_MODEL,
  KOKORO_VOICE,
  type TtsDevice,
  type WorkerIn,
  type WorkerOut,
} from "./kokoro-protocol";

/** The parts of the worker's global scope used here; the project's types
    describe a page, not a worker */
interface WorkerScope {
  postMessage: (message: WorkerOut, transfer: Transferable[]) => void;
  onmessage: ((event: MessageEvent<WorkerIn>) => void) | null;
}

const scope = self as unknown as WorkerScope;
const post = (message: WorkerOut, transfer: Transferable[] = []) =>
  scope.postMessage(message, transfer);

interface GpuNavigator {
  gpu?: { requestAdapter: () => Promise<unknown> };
}

/** WebGPU when the browser gives this worker an adapter */
async function pickDevice(): Promise<TtsDevice> {
  const gpu = (navigator as unknown as GpuNavigator).gpu;
  if (!gpu) return "wasm";
  try {
    return (await gpu.requestAdapter()) ? "webgpu" : "wasm";
  } catch {
    return "wasm";
  }
}

interface FileProgress {
  loaded: number;
  total: number;
}

interface ProgressInfo {
  status: string;
  file?: string;
  loaded?: number;
  total?: number;
}

let model: Promise<KokoroTTS> | null = null;

function load(): Promise<KokoroTTS> {
  if (model) return model;
  model = (async () => {
    const started = performance.now();
    const device = await pickDevice();
    // fp32 is the precision the model is made for on WebGPU; on the CPU the
    // 8-bit copy is a quarter of the size and runs faster
    const dtype = device === "webgpu" ? "fp32" : "q8";
    post({ type: "device", device, dtype });
    const files = new Map<string, FileProgress>();
    let lastPost = 0;
    const report = (force: boolean) => {
      const now = performance.now();
      if (!force && now - lastPost < 120) return;
      lastPost = now;
      let loaded = 0;
      let total = 0;
      for (const file of files.values()) {
        loaded += file.loaded;
        total += file.total;
      }
      post({ type: "progress", loaded, total });
    };
    const tts = await KokoroTTS.from_pretrained(KOKORO_MODEL, {
      dtype,
      device,
      progress_callback: (info: ProgressInfo) => {
        if (!info.file) return;
        if (info.status === "progress" && info.total) {
          files.set(info.file, { loaded: info.loaded ?? 0, total: info.total });
          report(false);
        } else if (info.status === "done") {
          const file = files.get(info.file);
          if (file) file.loaded = file.total;
          report(true);
        }
      },
    });
    post({ type: "ready", ms: Math.round(performance.now() - started) });
    return tts;
  })();
  // A failed load can be tried again on the next play
  model.catch(() => {
    model = null;
  });
  return model;
}

/** Pending "say" messages, newest last; one runs at a time */
let queue: Extract<WorkerIn, { type: "say" }>[] = [];
let running = false;

async function drain() {
  if (running) return;
  running = true;
  try {
    while (queue.length > 0) {
      const job = queue.shift();
      if (!job) break;
      const tts = await load();
      const started = performance.now();
      const clip = await tts.generate(job.text, {
        voice: KOKORO_VOICE,
        speed: job.speed,
      });
      const audio = clip.audio as Float32Array;
      post(
        {
          type: "audio",
          epoch: job.epoch,
          index: job.index,
          audio,
          sampleRate: clip.sampling_rate,
          ms: Math.round(performance.now() - started),
        },
        [audio.buffer as ArrayBuffer]
      );
    }
  } catch (error) {
    queue = [];
    post({
      type: "error",
      message: error instanceof Error ? error.message : String(error),
    });
  } finally {
    running = false;
  }
}

scope.onmessage = (event: MessageEvent<WorkerIn>) => {
  const message = event.data;
  if (message.type === "load") {
    load().catch((error: unknown) =>
      post({
        type: "error",
        message: error instanceof Error ? error.message : String(error),
      })
    );
  } else if (message.type === "say") {
    queue.push(message);
    drain();
  } else if (message.type === "cancel") {
    queue = [];
  }
};
