export const allowedRadii = [1, 3, 5, 10, 15, 25] as const;
export function distanceKm(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
) {
  const rad = (v: number) => (v * Math.PI) / 180,
    dLat = rad(b.latitude - a.latitude),
    dLon = rad(b.longitude - a.longitude),
    lat1 = rad(a.latitude),
    lat2 = rad(b.latitude),
    h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
export function roundedEstimate(km: number) {
  return Math.max(0.1, Math.round(km * 10) / 10);
}
