import { describe, expect, it } from "vitest";
import { countryFor, getCountryInfo } from "./opponent-info";

describe("opponent country flags", () => {
  it("maps bot ids to existing alpha-3 country codes", () => {
    expect(countryFor("pino")).toBe("ITA");
    expect(countryFor("sara")).toBe("NLD");
    expect(countryFor("amara")).toBe("NGA");
    expect(countryFor("temur")).toBe("UZB");
    expect(countryFor("marta")).toBe("COL");
    expect(countryFor("luca")).toBe("USA");
    expect(countryFor("ilaria")).toBe("KAZ");
    expect(countryFor("grandmaster:carlsen")).toBe("NOR");
  });

  it("resolves alpha-3 codes and their accessible country names", () => {
    expect(getCountryInfo("ITA")).toEqual({ alpha2: "it", name: "Italia" });
    expect(getCountryInfo("NLD")).toEqual({ alpha2: "nl", name: "Paesi Bassi" });
    expect(getCountryInfo("COL")).toEqual({ alpha2: "co", name: "Colombia" });
    expect(getCountryInfo("KAZ")).toEqual({ alpha2: "kz", name: "Kazakhstan" });
  });

  it("also resolves supported alpha-2 codes", () => {
    expect(getCountryInfo("it")?.name).toBe("Italia");
  });

  it("returns no country info for missing or unsupported codes", () => {
    expect(getCountryInfo()).toBeNull();
    expect(getCountryInfo("XXX")).toBeNull();
    expect(getCountryInfo("invalid")).toBeNull();
  });
});
