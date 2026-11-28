import { describe, expect, it } from "vitest";
import { freeConsultationStep, SYMPTOM_KEYS, hasExplicitEmergency } from "@/lib/free-consultation";
import { LANGUAGES, LANG_ORDER } from "@/lib/languages";
import type { ConversationTurn } from "@/lib/consultation";

describe("free tap consultation", () => {
  for (const lang of LANG_ORDER) {
    for (const symptom of SYMPTOM_KEYS) {
      it(`${lang} ${symptom} continues through safety questions and summary without an API`, () => {
        const t = LANGUAGES[lang];
        const history: ConversationTurn[] = [{ role: "assistant", text: t.howCanIHelp }, { role: "user", text: t[symptom] }];
        const first = freeConsultationStep(history, lang);
        expect(first.action).toBe("ask_followup");
        expect(first.message).toBe(t.dangerQuestion);
        history.push({ role: "assistant", text: first.message }, { role: "user", text: t.no });
        const second = freeConsultationStep(history, lang);
        expect(second.message).toBe(t.severeQuestion);
        history.push({ role: "assistant", text: second.message }, { role: "user", text: t.no });
        expect(freeConsultationStep(history, lang).action).toBe("confirm_symptoms");
      });
    }
    it(`${lang} yes to danger signs immediately interrupts intake`, () => {
      const t = LANGUAGES[lang];
      const result = freeConsultationStep([{ role: "assistant", text: t.dangerQuestion }, { role: "user", text: t.yes }], lang);
      expect(result.action).toBe("emergency");
      expect(result.urgency).toBe("emergency");
      expect(result.message).toContain("112");
      expect(result.message).toContain("108");
    });
    it(`${lang} unknown treatment gets honest uncertainty`, () => {
      const result = freeConsultationStep([{ role: "user", text: "Which tablet should I take?" }], lang);
      expect(result.action).toBe("uncertain");
      expect(result.message).toBe(LANGUAGES[lang].uncertainGeneral);
    });
  }
  it("does not treat denied danger symptoms as emergencies", () => {
    expect(hasExplicitEmergency("I have no severe chest pain")).toBe(false);
    expect(hasExplicitEmergency("I cannot breathe")).toBe(true);
  });
});