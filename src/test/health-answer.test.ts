import { describe, expect, it } from "vitest";
import { parseHealthAnswer, showsEmergencyCall } from "@/lib/health-answer";
import { EMERGENCY_NUMBERS } from "@/lib/languages";

describe("health answer rules", () => {
  it("shows the call buttons for a life-threatening emergency", () => {
    const a = parseHealthAnswer(JSON.stringify({ status: "ok", answer: "Call 108", urgency: "emergency" }));
    expect(showsEmergencyCall(a)).toBe(true);
  });

  it("does not show emergency call buttons for 'see a doctor soon'", () => {
    const a = parseHealthAnswer(JSON.stringify({ status: "ok", answer: "x", urgency: "see_doctor" }));
    expect(a.urgency).toBe("see_doctor");
    expect(showsEmergencyCall(a)).toBe(false);
  });

  it("offers both 112 and 108 as emergency numbers", () => {
    expect([...EMERGENCY_NUMBERS].sort()).toEqual(["108", "112"]);
  });

  it("never marks an unclear question as an emergency", () => {
    const a = parseHealthAnswer(JSON.stringify({ status: "unclear", answer: "", urgency: "emergency" }));
    expect(a.urgency).toBe("none");
  });

  it("treats an unknown urgency value as home care", () => {
    const a = parseHealthAnswer(JSON.stringify({ status: "ok", answer: "Rest", urgency: "maybe" }));
    expect(a.urgency).toBe("none");
  });
});
