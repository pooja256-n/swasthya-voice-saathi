// Shared voice style for every spoken line, so pre-recorded prompts and live answers sound alike.
export const VOICE_NAME = "Kore";

// Normal conversational pace (not slowed down), warm and clear. The voice model's safety filter
// sometimes rejects a wording by mistake, so callers retry with the next, simpler instruction.
const INSTRUCTIONS = [
  (lang: string) =>
    `Read this aloud in ${lang} at a natural conversational pace, in a warm, clear, friendly voice`,
  (lang: string) => `Say in ${lang}, warmly and clearly, at a normal speaking pace`,
  (lang: string) => `Say in ${lang}`,
];

export const SPEECH_ATTEMPTS = INSTRUCTIONS.length;

export function speechPayload(text: string, languageName: string, attempt = 0) {
  const instruction = INSTRUCTIONS[Math.min(attempt, INSTRUCTIONS.length - 1)]!(languageName);
  return {
    model: "google/gemini-3.1-flash-tts-preview" as const,
    contents: [{ role: "user" as const, parts: [{ text: `${instruction}: ${text}` }] }] as [
      { role: "user"; parts: { text: string }[] },
    ],
    generationConfig: {
      responseModalities: ["AUDIO" as const],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE_NAME } } },
    },
  };
}
