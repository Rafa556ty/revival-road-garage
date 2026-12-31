import { describe, expect, it } from "vitest";

// @ts-expect-error plain JS module of the game client
import { startsInParkingLot } from "../../public/game/access-rules.js";

describe("Estacionamento", () => {
  it.each(["svj", "demon", "mustang-rtr", "valkyrie"])("%s vai direto para a rodovia", (car) => {
    expect(startsInParkingLot("free", car)).toBe(false);
  });
  it.each(["huracan-evo", "revuelto", "chiron", "tourbillon", "m2"])("%s começa no estacionamento", (car) => {
    expect(startsInParkingLot("free", car)).toBe(true);
  });
  it("só o modo livre usa o estacionamento", () => {
    expect(startsInParkingLot("police", "revuelto")).toBe(false);
  });
});
