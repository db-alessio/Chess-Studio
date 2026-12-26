import { describe, expect, it } from "vitest";
import { getOpening, RANK_INFO, type MoveRank } from "@/lib/chess";
import { PERSONA_COMMENTS, PERSONA_END_GAME, PERSONA_THEORY_EXIT } from "./comments-data";
import { getPersonaForElo, PERSONAS } from "./personas";

describe("instructor personas", () => {
  it("uses only Coach Ada", () => {
    expect(PERSONAS).toHaveLength(1);
    expect(PERSONAS[0].id).toBe("ada");
    expect(getPersonaForElo(600).name).toBe("Coach Ada");
    expect(getPersonaForElo(2800).name).toBe("Coach Ada");
  });
  it("assegna una sola persona a ogni Elo da 600 a 2800", () => {
    for (let elo = 600; elo <= 2800; elo += 100) {
      const matches = PERSONAS.filter(
        (persona) => elo >= persona.eloMin && elo <= persona.eloMax,
      );
      expect(matches, `${elo}`).toHaveLength(1);
      expect(getPersonaForElo(elo).id).toBe(matches[0].id);
    }
  });

  it("ha tre varianti per ogni classificazione di ogni persona", () => {
    const ranks = Object.keys(RANK_INFO) as MoveRank[];
    for (const persona of PERSONAS) {
      expect(PERSONA_COMMENTS[persona.id]).toBeDefined();
      for (const rank of ranks) {
        expect(PERSONA_COMMENTS[persona.id][rank]).toHaveLength(3);
        for (const text of PERSONA_COMMENTS[persona.id][rank]) {
          expect(text.trim()).not.toBe("");
        }
      }
      expect(PERSONA_END_GAME[persona.id].win).toHaveLength(3);
      expect(PERSONA_END_GAME[persona.id].loss).toHaveLength(3);
      expect(PERSONA_END_GAME[persona.id].draw).toHaveLength(3);
      expect(PERSONA_THEORY_EXIT[persona.id]).toHaveLength(3);
    }
  });

  it("usa soltanto aperture esistenti nei repertori", () => {
    for (const persona of PERSONAS) {
      for (const id of [...persona.repertoire.w, ...persona.repertoire.b]) {
        expect(getOpening(id), `${persona.id}/${id}`).not.toBeNull();
      }
    }
  });
});
