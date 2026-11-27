// Pure rules for deciding whether a recording had speech, was too noisy, or was silent.

/** Frames quieter than this RMS level never count as speech. */
export const SPEECH_RMS_MIN = 0.02;
/** A background level (10th percentile RMS) at or above this is "too noisy". */
export const NOISY_FLOOR_RMS = 0.08;
/** Less voiced audio than this means "nothing was said". */
export const MIN_SPEECH_MS = 250;
/** Short answers like "1", "2", "3", "Yes", "No", "ஆம்", "అవును" can be brief. */
export const MIN_SHORT_SPEECH_MS = 140;

export type RecordingVerdict = "ok" | "noSpeech" | "noise";

export function noiseFloorOf(samples: number[]): number {
  if (samples.length === 0) return 0;
  const sorted = [...samples].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length * 0.1)] ?? 0;
}

export function isSpeechFrame(rms: number, noiseFloor: number): boolean {
  return rms > Math.max(SPEECH_RMS_MIN, noiseFloor * 2.2);
}

export function classifyRecording(
  stats: { speechMs: number; noiseFloor: number },
  minSpeechMs = MIN_SPEECH_MS,
): RecordingVerdict {
  if (stats.noiseFloor >= NOISY_FLOOR_RMS) return "noise";
  if (stats.speechMs < minSpeechMs) return "noSpeech";
  return "ok";
}

/** True when speech recognition returned nothing meaningful (allows single digits 1-3 for option choices). */
export function isEmptyTranscript(text: string): boolean {
  const trimmed = text.trim();
  if (/^[1-3]$/.test(trimmed)) return false;
  const letters = trimmed.replace(/[\s\p{P}\p{S}]/gu, "");
  return letters.length < 2;
}
