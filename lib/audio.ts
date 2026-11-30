/** A new Web Audio context, from the prefixed constructor on older Safari,
    or null where there is no Web Audio at all */
export function newAudioContext(): AudioContext | null {
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  return Ctor ? new Ctor() : null;
}
