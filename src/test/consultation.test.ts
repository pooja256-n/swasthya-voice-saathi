import { describe, expect, it } from "vitest";
import { parseConsultationStep, parseFinalGuidance } from "@/lib/consultation";
import { showsEmergencyCall } from "@/lib/health-answer";
import { LANGUAGES } from "@/lib/languages";

describe("consultation safety rules", () => {
  it("forces emergency urgency and shows 112/108 when an emergency is detected", () => {
    const step = parseConsultationStep(
      JSON.stringify({
        action: "emergency",
        message: "Please get emergency help now and call 112 or 108.",
        symptomSummary: "",
        urgency: "none",
        uncertaintyKind: "none",
      }),
      "en",
    );
    expect(step.action).toBe("emergency");
    expect(step.urgency).toBe("emergency");
    expect(showsEmergencyCall(step)).toBe(true);
  });

  it("enforces the exact honest uncertainty reply when treatment info is not reliable", () => {
    const step = parseConsultationStep(
      JSON.stringify({
        action: "uncertain",
        message: "Take some random tablet",
        symptomSummary: "",
        urgency: "none",
        uncertaintyKind: "treatment",
      }),
      "en",
    );
    expect(step.urgency).toBe("see_doctor");
    expect(step.message).toBe(LANGUAGES.en.uncertainTreatment);
  });

  it("enforces the exact honest uncertainty reply in final guidance when uncertain", () => {
    const guidance = parseFinalGuidance(
      JSON.stringify({
        status: "uncertain",
        uncertaintyKind: "general",
        guidance: "",
        whenToSeeDoctor: "Visit a nearby doctor soon.",
        urgency: "none",
      }),
      "te",
    );
    expect(guidance.status).toBe("uncertain");
    expect(guidance.urgency).toBe("see_doctor");
    expect(guidance.guidance).toBe(LANGUAGES.te.uncertainGeneral);
  });

  it("never marks unclear or non-health replies as urgent", () => {
    const unclear = parseConsultationStep(
      JSON.stringify({
        action: "unclear",
        message: "",
        symptomSummary: "",
        urgency: "emergency",
        uncertaintyKind: "none",
      }),
      "ta",
    );
    expect(unclear.urgency).toBe("none");
  });
});