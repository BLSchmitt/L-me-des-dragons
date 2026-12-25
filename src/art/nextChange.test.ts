import { HORIZON_MS, STEP_MS, nextChange } from "./nextChange";

const T0 = 1_800_000_000_000;

/** Une vie qui remonte : 0 à 100 % en `fullMs`, lue par bandes comme les cadres. */
const band = (fullMs: number, reads?: { count: number }) => (at: number): string => {
  if (reads !== undefined) reads.count += 1;
  const share = (at - T0) / fullMs;
  return share >= 0.75 ? "intact" : share >= 0.5 ? "raye" : share >= 0.25 ? "brise" : "grave";
};

describe("nextChange", () => {
  it("trouve le prochain changement, jamais trop tôt, au plus une seconde trop tard", () => {
    const read = band(20 * 60_000);
    let now = T0;
    for (const [minutes, expected] of [[5, "brise"], [10, "raye"], [15, "intact"]] as const) {
      const at = nextChange(read, now);
      expect(at).not.toBeNull();
      expect(at! - (T0 + minutes * 60_000)).toBeGreaterThanOrEqual(0);
      expect(at! - (T0 + minutes * 60_000)).toBeLessThanOrEqual(STEP_MS);
      expect(read(at!)).toBe(expected);
      now = at!;
    }
    expect(nextChange(read, now)).toBeNull();
  });

  it("rien à prévoir : une valeur fixe, ou un changement au-delà de l'horizon", () => {
    expect(nextChange(() => "intact", T0)).toBeNull();
    expect(nextChange(band(8 * HORIZON_MS), T0)).toBeNull();
  });

  it("ne coûte qu'une trentaine de lectures, même pour une très longue attente", () => {
    const reads = { count: 0 };
    nextChange(band(3 * HORIZON_MS, reads), T0);
    expect(reads.count).toBeLessThan(30);
  });
});
