import { useCallback, useRef, useState } from "react";
import {
  MIN_SHORT_SPEECH_MS,
  MIN_SPEECH_MS,
  classifyRecording,
  isSpeechFrame,
  noiseFloorOf,
  type RecordingVerdict,
} from "@/lib/recording";

export class MicUnavailableError extends Error {}

export interface RecordingResult {
  blob: Blob;
  mime: string;
  verdict: RecordingVerdict;
}

export interface RecordOptions {
  /** Shorter silence/speech thresholds for quick answers like "1", "Yes", "No", "Telugu". */
  shortAnswer?: boolean;
}

const FRAME_MS = 50;
const SILENCE_AFTER_SPEECH_MS = 1800;
const SHORT_SILENCE_AFTER_SPEECH_MS = 1300;
const NO_SPEECH_TIMEOUT_MS = 7000;
const MAX_RECORDING_MS = 22000;

function pickMime(): string {
  const options = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
  for (const m of options) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) return m;
  }
  return "";
}

export function useVoiceRecorder() {
  const [level, setLevel] = useState(0);
  const [recording, setRecording] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  const stop = useCallback(() => stopRef.current?.(), []);

  const record = useCallback(async (options?: RecordOptions): Promise<RecordingResult> => {
    // Never allow two overlapping microphone sessions.
    stopRef.current?.();

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      throw new MicUnavailableError("unsupported");
    }
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch {
      throw new MicUnavailableError("denied");
    }

    const mime = pickMime();
    const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    const AudioCtx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    source.connect(analyser);
    const buf = new Float32Array(analyser.fftSize);

    const samples: number[] = [];
    let speechMs = 0;
    let silenceMs = 0;
    let elapsed = 0;
    const minSpeech = options?.shortAnswer ? MIN_SHORT_SPEECH_MS : MIN_SPEECH_MS;
    const silenceCutoff = options?.shortAnswer ? SHORT_SILENCE_AFTER_SPEECH_MS : SILENCE_AFTER_SPEECH_MS;

    return new Promise<RecordingResult>((resolve) => {
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        clearInterval(timer);
        stopRef.current = null;
        if (recorder.state !== "inactive") recorder.stop();
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close();
        setRecording(false);
        setLevel(0);
        const type = recorder.mimeType || mime || "audio/webm";
        resolve({
          blob: new Blob(chunks, { type }),
          mime: type,
          verdict: classifyRecording({ speechMs, noiseFloor: noiseFloorOf(samples) }, minSpeech),
        });
      };

      const timer = setInterval(() => {
        analyser.getFloatTimeDomainData(buf);
        let sum = 0;
        for (let i = 0; i < buf.length; i++) sum += (buf[i] ?? 0) ** 2;
        const rms = Math.sqrt(sum / buf.length);
        samples.push(rms);
        elapsed += FRAME_MS;
        setLevel(Math.min(1, rms * 8));

        if (isSpeechFrame(rms, noiseFloorOf(samples))) {
          speechMs += FRAME_MS;
          silenceMs = 0;
        } else {
          silenceMs += FRAME_MS;
        }
        const hasSpoken = speechMs >= minSpeech;
        if (hasSpoken && silenceMs >= silenceCutoff) finish();
        else if (!hasSpoken && elapsed >= NO_SPEECH_TIMEOUT_MS) finish();
        else if (elapsed >= MAX_RECORDING_MS) finish();
      }, FRAME_MS);

      stopRef.current = finish;
      recorder.start(250);
      setRecording(true);
    });
  }, []);

  return { record, stop, level, recording };
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      resolve(result.slice(result.indexOf(",") + 1));
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}
