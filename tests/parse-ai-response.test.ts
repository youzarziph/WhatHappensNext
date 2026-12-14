import { describe, expect, it, vi } from "vitest";
import { parseAiResponse } from "@/services/prediction";
import { UserFacingError } from "@/lib/errors";

const valid = {
  mainPrediction: "The hero escapes.",
  confidence: 78,
  genre: "Fantasy",
  characters: [{ name: "Aria", survivalChance: 85 }],
  modes: [
    {
      type: "most_likely",
      label: "Most Likely",
      prediction: "She wins.",
      confidence: 80,
      reasoning: "Because.",
      characters: [{ name: "Aria", survivalChance: 85 }],
    },
  ],
  evidence: [{ clue: "A sword", significance: "It matters" }],
  alternativeTimeline: "She loses.",
  whatIf: "What if she left?",
};

describe("parseAiResponse", () => {
  it("parses clean JSON", () => {
    expect(parseAiResponse(JSON.stringify(valid)).genre).toBe("Fantasy");
  });

  it("extracts JSON wrapped in markdown fences / prose", () => {
    const raw = "Here you go:\n```json\n" + JSON.stringify(valid) + "\n```";
    expect(parseAiResponse(raw).mainPrediction).toBe("The hero escapes.");
  });

  it("clamps out-of-range numbers instead of failing", () => {
    const raw = JSON.stringify({ ...valid, confidence: 140, characters: [{ name: "A", survivalChance: -20 }] });
    const out = parseAiResponse(raw);
    expect(out.confidence).toBe(100);
    expect(out.characters[0].survivalChance).toBe(0);
  });

  it("fills defaults for optional fields", () => {
    const rest: Partial<typeof valid> = { ...valid };
    delete rest.evidence;
    delete rest.whatIf;
    delete rest.alternativeTimeline;
    const out = parseAiResponse(JSON.stringify(rest));
    expect(out.evidence).toEqual([]);
    expect(out.whatIf).toBe("");
  });

  it("rejects a response with no modes", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const raw = JSON.stringify({ ...valid, modes: [] });
    expect(() => parseAiResponse(raw)).toThrow(UserFacingError);
  });

  it("rejects an unknown mode type", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const raw = JSON.stringify({ ...valid, modes: [{ ...valid.modes[0], type: "nope" }] });
    expect(() => parseAiResponse(raw)).toThrow(UserFacingError);
  });

  it("rejects non-JSON output", () => {
    expect(() => parseAiResponse("sorry, I can't do that")).toThrow(UserFacingError);
  });
});
