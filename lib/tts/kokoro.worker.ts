/*
 * Runs the Kokoro voice model off the page's main thread. It loads only when
 * the page asks (the reader pressed play), on WebGPU when the browser has a
 * GPU adapter, else on WebAssembly. The files land in the browser's cache, so
 * later visits load from disk. Each "say" message gets back one clip.
 *
 * The kokoro-js library is not in the site's bundle. It is the file in
 * public/vendor/kokoro-js, fetched by this worker on the first play.
 */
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

/** The parts of kokoro-js used here */
interface KokoroClip {
  audio: Float32Array;
  sampling_rate: number;
}

interface KokoroModel {
  generate: (
    text: string,
    options: { voice: string; speed: number }
  ) => Promise<KokoroClip>;
}

interface KokoroLibrary {
  KokoroTTS: {
    from_pretrained: (
      model: string,
      options: {
        dtype: "fp32" | "q8";
        device: TtsDevice;
        progress_callback: (info: ProgressInfo) => void;
      }
    ) => Promise<KokoroModel>;
  };
}

/** Address of the library file, from the last "load" message */
let libraryUrl = "";
let library: Promise<KokoroLibrary> | null = null;

function loadLibrary(): Promise<KokoroLibrary> {
  if (!library) {
    // The bundler must leave this import alone: the address is only known
    // in the browser
    library = import(
      /* webpackIgnore: true */ /* turbopackIgnore: true */ libraryUrl
    ) as Promise<KokoroLibrary>;
    library.catch(() => {
      library = null;
    });
  }
  return library;
}

interface GpuNavigator {
  gpu?: { requestAdapter: () => Promise<unknown> };
}

/** WebGPU when the browser gives this worker an adapter */
async function pickDevice(): Promise<TtsDevice> {
  const gpu = (navigator as unknown as GpuNavigator).gpu;
  if (!gpu) {
    return "wasm";
  }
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

/** Fetches the model's files for one device, reporting the bytes read */
async function start(device: TtsDevice): Promise<KokoroModel> {
  const { KokoroTTS } = await loadLibrary();
  post({ type: "device", device });
  const files = new Map<string, FileProgress>();
  let lastPost = 0;
  const report = (force: boolean) => {
    const now = performance.now();
    if (!force && now - lastPost < 120) {
      return;
    }
    lastPost = now;
    let loaded = 0;
    let total = 0;
    for (const file of files.values()) {
      loaded += file.loaded;
      total += file.total;
    }
    post({ type: "progress", loaded, total });
  };
  return KokoroTTS.from_pretrained(KOKORO_MODEL, {
    // fp32 is the precision the model is made for on WebGPU; on the CPU the
    // 8-bit copy is under a third of the size and runs faster
    dtype: device === "webgpu" ? "fp32" : "q8",
    device,
    progress_callback: (info: ProgressInfo) => {
      if (!info.file) {
        return;
      }
      if (info.status === "progress" && info.total) {
        files.set(info.file, { loaded: info.loaded ?? 0, total: info.total });
        report(false);
      } else if (info.status === "done") {
        const file = files.get(info.file);
        if (file) {
          file.loaded = file.total;
        }
        report(true);
      }
    },
  });
}

let model: Promise<KokoroModel> | null = null;
/** From the last "load" message */
let gpuAllowed = true;

function load(): Promise<KokoroModel> {
  if (model) {
    return model;
  }
  model = (async () => {
    const started = performance.now();
    const device = gpuAllowed ? await pickDevice() : "wasm";
    let tts: KokoroModel;
    try {
      tts = await start(device);
    } catch (error) {
      if (device !== "webgpu") {
        throw error;
      }
      // The GPU would not take the model; the CPU copy still can
      tts = await start("wasm");
    }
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
  if (running) {
    return;
  }
  running = true;
  try {
    while (queue.length > 0) {
      const job = queue.shift();
      if (!job) {
        break;
      }
      const tts = await load();
      const started = performance.now();
      const clip = await tts.generate(job.text, {
        voice: KOKORO_VOICE,
        speed: job.speed,
      });
      const { audio } = clip;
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
    gpuAllowed = message.gpu;
    libraryUrl = message.lib;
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
