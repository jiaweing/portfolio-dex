/** The messages between the read-aloud player and its voice model worker */

export const KOKORO_MODEL = "onnx-community/Kokoro-82M-v1.0-ONNX";
/** American English, the model's best graded voice */
export const KOKORO_VOICE = "af_heart";

/** The kokoro-js build served from public/, loaded only on the first play */
export const KOKORO_LIBRARY = "/vendor/kokoro-js/1.2.1/kokoro.web.js";

export type TtsDevice = "webgpu" | "wasm";

export type WorkerIn =
  /** `gpu` false keeps the model on the CPU even where WebGPU exists; `lib`
      is the full address of the kokoro-js file */
  | { type: "load"; gpu: boolean; lib: string }
  | { type: "say"; epoch: number; index: number; text: string; speed: number }
  /** Drop every clip asked for and not yet started */
  | { type: "cancel" };

export type WorkerOut =
  | { type: "device"; device: TtsDevice }
  /** Bytes of model files read so far, from the network or the cache */
  | { type: "progress"; loaded: number; total: number }
  | { type: "ready"; ms: number }
  | {
      type: "audio";
      epoch: number;
      index: number;
      audio: Float32Array;
      sampleRate: number;
      /** Time the model took to make the clip */
      ms: number;
    }
  | { type: "error"; message: string };
