import { describe, expect, it } from "vitest";
import { distanceKm, roundedEstimate } from "./geo";
describe("privacy preserving distance", () => {
  it("computes Haversine distance in kilometers", () => {
    expect(
      distanceKm(
        { latitude: -6.2, longitude: 106.8 },
        { latitude: -6.2, longitude: 106.8 },
      ),
    ).toBe(0);
    expect(
      distanceKm({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 }),
    ).toBeCloseTo(111.19, 0);
  });
  it("rounds displayed distance estimates", () => {
    expect(roundedEstimate(2.34)).toBe(2.3);
    expect(roundedEstimate(0)).toBe(0.1);
  });
});
