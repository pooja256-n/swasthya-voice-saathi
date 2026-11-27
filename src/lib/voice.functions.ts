import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { ConsultationStepResult, FinalGuidanceResult } from "./consultation";
import {
  answerQuestion,
  generateSafeGuidance,
  nextConsultationStep,
  synthesize,
  toServiceError,
  transcribe,
} from "./voice.server";

const lang = z.enum(["te", "hi", "ta", "en"]);
const turnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  text: z.string().min(1).max(1500),
});

export type ServiceResult<T> = { ok: true; data: T } | { ok: false; error: "network" | "busy" | "unknown" };

export const transcribeSpeech = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        audioBase64: z.string().min(1).max(8_000_000),
        mime: z.string().max(100),
        lang: lang.nullable(),
        mode: z.enum(["language", "question", "command"]).default("question"),
      })
      .parse(data),
  )
  .handler(async ({ data }): Promise<ServiceResult<{ text: string }>> => {
    try {
      const bytes = Buffer.from(data.audioBase64, "base64");
      const baseMime = data.mime.split(";")[0] ?? "audio/webm";
      const ext = baseMime.includes("mp4") ? "mp4" : baseMime.includes("ogg") ? "ogg" : baseMime.includes("wav") ? "wav" : "webm";
      const text = await transcribe(new Blob([bytes], { type: baseMime }), `voice.${ext}`, data.lang, data.mode);
      return { ok: true, data: { text } };
    } catch (error) {
      return { ok: false, error: toServiceError(error) };
    }
  });

export const askHealthQuestion = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ question: z.string().min(1).max(1000), lang }).parse(data),
  )
  .handler(async ({ data }) => {
    try {
      const result = await answerQuestion(data.question, data.lang);
      return { ok: true as const, data: result };
    } catch (error) {
      return { ok: false as const, error: toServiceError(error) };
    }
  });

export const consultNextStep = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        history: z.array(turnSchema).min(1).max(20),
        lang,
        isCorrection: z.boolean().default(false),
      })
      .parse(data),
  )
  .handler(async ({ data }): Promise<ServiceResult<ConsultationStepResult>> => {
    try {
      const result = await nextConsultationStep(data.history, data.lang, data.isCorrection);
      return { ok: true, data: result };
    } catch (error) {
      return { ok: false, error: toServiceError(error) };
    }
  });

export const getHealthGuidance = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        history: z.array(turnSchema).min(1).max(20),
        symptomSummary: z.string().min(1).max(1500),
        lang,
      })
      .parse(data),
  )
  .handler(async ({ data }): Promise<ServiceResult<FinalGuidanceResult>> => {
    try {
      const result = await generateSafeGuidance(data.history, data.symptomSummary, data.lang);
      return { ok: true, data: result };
    } catch (error) {
      return { ok: false, error: toServiceError(error) };
    }
  });

export const speakText = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ text: z.string().min(1).max(1500), lang }).parse(data),
  )
  .handler(async ({ data }): Promise<ServiceResult<{ base64: string; mime: string }>> => {
    try {
      return { ok: true, data: await synthesize(data.text, data.lang) };
    } catch (error) {
      return { ok: false, error: toServiceError(error) };
    }
  });
