// Shape of a health answer and the rules for reading the AI's reply safely.

/** none = home care is enough; see_doctor = visit a doctor soon; emergency = life-threatening, call 112/108 now. */
export type Urgency = "none" | "see_doctor" | "emergency";

export interface HealthAnswer {
  status: "ok" | "unclear" | "not_health";
  answer: string;
  urgency: Urgency;
}

export const HEALTH_ANSWER_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    status: { type: "string", enum: ["ok", "unclear", "not_health"] },
    answer: { type: "string" },
    urgency: { type: "string", enum: ["none", "see_doctor", "emergency"] },
  },
  required: ["status", "answer", "urgency"],
} as const;

export function parseHealthAnswer(raw: string): HealthAnswer {
  const parsed = JSON.parse(raw) as { status?: unknown; answer?: unknown; urgency?: unknown; urgent?: unknown };
  const status =
    parsed.status === "unclear" || parsed.status === "not_health" ? parsed.status : "ok";
  const urgency: Urgency =
    parsed.urgency === "emergency" || parsed.urgent === true
      ? "emergency"
      : parsed.urgency === "see_doctor"
        ? "see_doctor"
        : "none";
  return {
    status,
    answer: typeof parsed.answer === "string" ? parsed.answer.trim() : "",
    urgency: status === "ok" ? urgency : "none",
  };
}

/** Whether to show the big 112 / 108 call buttons. */
export function showsEmergencyCall(a: Pick<HealthAnswer, "urgency">): boolean {
  return a.urgency === "emergency";
}
