let audio: AudioContext | undefined;
let lastTone = 0;

export function mistakeSound(enabled: boolean) {
  if (!enabled || typeof AudioContext === "undefined" || performance.now() - lastTone < 120) return;
  try {
    audio ??= new AudioContext();
    void audio.resume().catch(() => undefined);
    const now = audio.currentTime;
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.type = "sine";
    tone.frequency.setValueAtTime(270, now);
    tone.frequency.exponentialRampToValueAtTime(170, now + 0.075);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.065, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    tone.connect(gain).connect(audio.destination);
    tone.onended = () => {
      tone.disconnect();
      gain.disconnect();
    };
    tone.start(now);
    tone.stop(now + 0.1);
    lastTone = performance.now();
  } catch {
    /* The same feedback is always shown beside the character. */
  }
}
