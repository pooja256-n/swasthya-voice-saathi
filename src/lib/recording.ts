// Pure rules for deciding whether a recording had speech, was too noisy, or was silent.

/** Frames quieter than this RMS level never count as speech. */
export const SPEECH_RMS_MIN = 0.02;
/** A background level (10th percentile RMS) at or above this is "too noisy". */
export const NOISY_FLOOR_RMS = 0.08;
/** Less voiced audio than this means "nothing was said". */
export const MIN_SPEECH_MS = 300;

export type RecordingVerdict = "ok" | "noSpeech" | "noise";

export function noiseFloorOf(samples: number[]): number {
  if (samples.length === 0) return 0;
  const sorted = [...samples].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length * 0.1)] ?? 0;
}

export function isSpeechFrame(rms: number, noiseFloor: number): boolean {
  return rms > Math.max(SPEECH_RMS_MIN, noiseFloor * 2.2);
}

export function classifyRecording(stats: { speechMs: number; noiseFloor: number }): RecordingVerdict {
  if (stats.noiseFloor >= NOISY_FLOOR_RMS) return "noise";
  if (stats.speechMs < MIN_SPEECH_MS) return "noSpeech";
  return "ok";
}

/** True when speech recognition returned nothing meaningful (only spaces/punctuation, or one letter). */
export function isEmptyTranscript(text: string): boolean {
  const letters = text.replace(/[\s\p{P}\p{S}]/gu, "");
  return letters.length < 2;
}
