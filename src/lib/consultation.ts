// Multi-turn symptom intake, summary confirmation, strict medicine safety,
// medical honesty, and emergency detection rules.
import { LANGUAGES, type LangCode } from "./languages";
import type { Urgency } from "./health-answer";

export interface ConversationTurn {
  role: "user" | "assistant";
  text: string;
}

export type ConsultationAction =
  | "ask_followup"
  | "confirm_symptoms"
  | "emergency"
  | "uncertain"
  | "not_health"
  | "unclear";

export type UncertaintyKind = "none" | "general" | "treatment";

export interface ConsultationStepResult {
  action: ConsultationAction;
  message: string;
  symptomSummary: string;
  urgency: Urgency;
  uncertaintyKind: UncertaintyKind;
}

export interface FinalGuidanceResult {
  status: "ok" | "uncertain";
  uncertaintyKind: UncertaintyKind;
  guidance: string;
  whenToSeeDoctor: string;
  urgency: Urgency;
}

export const CONSULTATION_STEP_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    action: {
      type: "string",
      enum: ["ask_followup", "confirm_symptoms", "emergency", "uncertain", "not_health", "unclear"],
    },
    message: { type: "string" },
    symptomSummary: { type: "string" },
    urgency: { type: "string", enum: ["none", "see_doctor", "emergency"] },
    uncertaintyKind: { type: "string", enum: ["none", "general", "treatment"] },
  },
  required: ["action", "message", "symptomSummary", "urgency", "uncertaintyKind"],
} as const;

export const FINAL_GUIDANCE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    status: { type: "string", enum: ["ok", "uncertain"] },
    uncertaintyKind: { type: "string", enum: ["none", "general", "treatment"] },
    guidance: { type: "string" },
    whenToSeeDoctor: { type: "string" },
    urgency: { type: "string", enum: ["none", "see_doctor", "emergency"] },
  },
  required: ["status", "uncertaintyKind", "guidance", "whenToSeeDoctor", "urgency"],
} as const;

function parseUrgency(value: unknown): Urgency {
  if (value === "emergency") return "emergency";
  if (value === "see_doctor") return "see_doctor";
  return "none";
}

function parseUncertaintyKind(value: unknown): UncertaintyKind {
  if (value === "treatment") return "treatment";
  if (value === "general") return "general";
  return "none";
}

export function honestUncertaintyMessage(lang: LangCode, kind: UncertaintyKind): string {
  return kind === "treatment" ? LANGUAGES[lang].uncertainTreatment : LANGUAGES[lang].uncertainGeneral;
}

export function parseConsultationStep(raw: string, lang: LangCode): ConsultationStepResult {
  const parsed = JSON.parse(raw) as Record<string, unknown>;
  const rawAction = parsed["action"];
  const action: ConsultationAction =
    rawAction === "ask_followup" ||
    rawAction === "confirm_symptoms" ||
    rawAction === "emergency" ||
    rawAction === "uncertain" ||
    rawAction === "not_health" ||
    rawAction === "unclear"
      ? rawAction
      : "unclear";

  const uncertaintyKind = parseUncertaintyKind(parsed["uncertaintyKind"]);
  let message = typeof parsed["message"] === "string" ? parsed["message"].trim() : "";
  const symptomSummary = typeof parsed["symptomSummary"] === "string" ? parsed["symptomSummary"].trim() : "";
  let urgency = parseUrgency(parsed["urgency"]);

  if (action === "emergency") {
    urgency = "emergency";
  } else if (action === "unclear" || action === "not_health") {
    urgency = "none";
  } else if (action === "uncertain") {
    urgency = "see_doctor";
    message = honestUncertaintyMessage(lang, uncertaintyKind);
  }

  return { action, message, symptomSummary, urgency, uncertaintyKind };
}

export function parseFinalGuidance(raw: string, lang: LangCode): FinalGuidanceResult {
  const parsed = JSON.parse(raw) as Record<string, unknown>;
  const status = parsed["status"] === "uncertain" ? "uncertain" : "ok";
  const uncertaintyKind = parseUncertaintyKind(parsed["uncertaintyKind"]);
  let urgency = parseUrgency(parsed["urgency"]);
  let guidance = typeof parsed["guidance"] === "string" ? parsed["guidance"].trim() : "";
  const whenToSeeDoctor =
    typeof parsed["whenToSeeDoctor"] === "string" ? parsed["whenToSeeDoctor"].trim() : "";

  if (status === "uncertain" || !guidance) {
    guidance = honestUncertaintyMessage(lang, uncertaintyKind);
    if (urgency === "none") urgency = "see_doctor";
    return { status: "uncertain", uncertaintyKind, guidance, whenToSeeDoctor, urgency };
  }

  return { status: "ok", uncertaintyKind: "none", guidance, whenToSeeDoctor, urgency };
}