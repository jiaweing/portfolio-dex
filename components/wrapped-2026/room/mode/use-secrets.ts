import {
  type Dispatch,
  type RefObject,
  type SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { findEgg } from "@/lib/easter-eggs";
import type { RoomHandle } from "../scene/core/types";
import type { Sound } from "../scene/sound";
import { SECRET_COUNT, type SecretId, secretOf } from "../secrets";
import { readSecrets, saveSecrets } from "./saved";
import type { Toast } from "./types";

/** The room's secrets: which are out, and what happens when a new one is.
    Called from RoomMode before the scene is built, so the scene starts with
    what the earlier visits left behind. */
export function useSecrets({
  handle,
  audio,
  setToast,
}: {
  handle: RefObject<RoomHandle | null>;
  audio: RefObject<Sound | null>;
  setToast: Dispatch<SetStateAction<Toast | null>>;
}) {
  const [secrets, setSecrets] = useState<SecretId[]>([]);
  const secretsRef = useRef<SecretId[]>([]);

  useEffect(() => {
    const saved = readSecrets();
    secretsRef.current = saved;
    setSecrets(saved);
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs and the state setter passed in from RoomMode are stable
  const collectSecret = useCallback((id: SecretId) => {
    const have = secretsRef.current;
    if (have.includes(id)) {
      return;
    }
    const next = [...have, id];
    secretsRef.current = next;
    setSecrets(next);
    saveSecrets(next);
    const all = next.length >= SECRET_COUNT;
    if (all) {
      findEgg("secrets");
      audio.current?.fanfare();
      handle.current?.celebrate();
    } else {
      audio.current?.secret();
    }
    const secret = secretOf(id);
    setToast({
      key: Date.now(),
      title: secret.name,
      body: secret.found,
      secret: all
        ? `All ${SECRET_COUNT} secrets found`
        : `Secret ${next.length} of ${SECRET_COUNT}`,
      hold: 6000,
    });
  }, []);

  /** Starting over: none of them is out. The saved list is cleared by
      whoever asks. */
  const forgetSecrets = useCallback(() => {
    secretsRef.current = [];
    setSecrets([]);
  }, []);

  return { secrets, secretsRef, collectSecret, forgetSecrets };
}
