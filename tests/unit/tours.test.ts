import { describe, expect, it } from "vitest";
import { tours } from "@/lib/seed/tours";
import { answerWish, WISH_LIMIT } from "@/lib/tours";

function ask(wish: string) {
  const outcome = answerWish(wish);
  if ("error" in outcome) throw new Error(outcome.error);
  const { answer } = outcome;
  return { ...answer, places: answer.tours.map((t) => t.place) };
}

describe("the tour assistant", () => {
  it.each([
    ["Somewhere calm by the sea, not too expensive", "en", ["Tipaza", "Béjaïa"]],
    ["Un week-end à la montagne", "fr", ["Djurdjura"]],
    ["رحلة إلى الصحراء مع العائلة", "ar", ["Taghit"]],
    ["bghit nrouh lbhar, haja rkhissa", "fr", ["Tipaza", "Béjaïa"]],
    ["مكان هادئ قرب البحر وغير غالي", "ar", ["Tipaza", "Béjaïa"]],
    ["Three days in the desert", "en", []],
    ["A week in the desert under 50 000 DA", "en", ["Taghit"]],
    ["Constantine or Oran", "en", ["Constantine", "Oran"]],
    ["History and food in a city", "en", ["Algiers", "Constantine", "Oran"]],
    ["une journée pas chère à Tipaza", "fr", ["Tipaza"]],
  ])("answers “%s”", (wish, language, places) => {
    expect(ask(wish)).toMatchObject({ language, places });
  });

  it("keeps out what someone doesn't want", () => {
    expect(ask("something calm but not by the sea").places).toEqual(["Djurdjura", "Taghit"]);
    expect(ask("I don't want the sea or the desert, just adventure").places).toEqual(["Djurdjura"]);
    expect(ask("du calme, sans la plage").places).toEqual(["Djurdjura", "Taghit"]);
  });

  it.each(["A ski trip to Japan", "a beach in Dubai", "un voyage à Paris", "رحلة إلى اليابان", "safari with my kids", "to the moon", "beach holiday in Narnia with my family"])(
    "refuses to invent “%s”",
    (wish) => {
      const answer = ask(wish);
      expect(answer.tours).toEqual([]);
      expect(answer.understood.length).toBeGreaterThan(0);
      expect(answer.considered.every((c) => !c.suggested && c.reason)).toBe(true);
    },
  );

  it("repeats a word it can't offer as it was written", () => {
    expect(ask("A Ski trip To Japan").understood).toEqual(["“Ski”", "“Japan”"]);
  });

  it("doesn't guess when it understood nothing", () => {
    for (const wish of ["hello", "blorp", "???", "surprise me", "42"]) {
      expect(ask(wish), wish).toMatchObject({ tours: [], understood: [] });
    }
  });

  it("admits which words it left out", () => {
    expect(ask("a volcano beach in july for 4 people").ignored).toEqual(["volcano", "july", "4"]);
    expect(ask("a volcano beach").places.length).toBeGreaterThan(0);
  });

  it("says what a suggestion doesn't have", () => {
    const { tours: suggested } = ask("calm mountains with my kids, budget 20 000 DA");
    expect(suggested).toMatchObject([{ place: "Djurdjura", fits: ["calm", "in the mountains", "up to 20,000 DA"], lacks: ["family trips"] }]);
  });

  it("only ever suggests trips from the list, exactly as they are", () => {
    for (const wish of ["sea", "desert", "mountains", "city", "calm", "food", "family", "cheap", "7 days"]) {
      const { tours: suggested, considered } = ask(wish);
      expect(suggested.length, wish).toBeGreaterThan(0);
      for (const { fits, lacks, ...tour } of suggested) {
        expect(tours.find((t) => t.id === tour.id)).toMatchObject(tour);
        expect(fits.length + lacks.length).toBeGreaterThan(0);
      }
      expect(considered.map((c) => c.id)).toEqual(tours.map((t) => t.id));
    }
  });

  it("refuses an empty, long or malformed wish", () => {
    for (const bad of ["", "   ", undefined, null, 5, {}, "x".repeat(WISH_LIMIT + 1)]) {
      expect(answerWish(bad).status, String(bad)).toBe(422);
    }
  });
});
