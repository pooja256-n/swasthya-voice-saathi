// Shared voice style for every spoken line, so pre-recorded prompts and live answers sound alike.
export const VOICE_NAME = "Kore";

/** Spoken style: a normal conversational pace (not slowed down), with clear pronunciation. */
export function speechInstruction(languageName: string): string {
  return `Speak in ${languageName} at a normal, natural conversational pace, like a friendly local health worker talking face to face. Do not slow down or stretch words. Use a calm, warm, caring voice with clear pronunciation so an elderly listener can easily follow`;
}

export function speechPayload(text: string, languageName: string) {
  return {
    model: "google/gemini-3.1-flash-tts-preview" as const,
    contents: [
      {
        role: "user" as const,
        parts: [{ text: `${speechInstruction(languageName)}: ${text}` }],
      },
    ] as [{ role: "user"; parts: { text: string }[] }],
    generationConfig: {
      responseModalities: ["AUDIO" as const],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE_NAME } } },
    },
  };
}
