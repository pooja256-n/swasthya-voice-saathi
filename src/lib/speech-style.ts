// Shared voice style for every spoken line, so pre-recorded prompts and live answers sound alike.
export const VOICE_NAME = "Kore";

export function speechPayload(text: string, languageName: string) {
  return {
    model: "google/gemini-3.1-flash-tts-preview" as const,
    contents: [
      {
        role: "user" as const,
        parts: [
          {
            text: `Speak in ${languageName} in a calm, warm, caring voice, slowly and clearly, for an elderly village listener: ${text}`,
          },
        ],
      },
    ] as [{ role: "user"; parts: { text: string }[] }],
    generationConfig: {
      responseModalities: ["AUDIO" as const],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE_NAME } } },
    },
  };
}
