export type VehicleType = 'two_wheeler' | 'car';

export const BENGALURU_PETROL_INR_PER_LITRE = 110.9;
export const NH44_TOLL_SHARE_INR = 20;
export const MAX_LEGAL_DYNAMIC_MULTIPLIER = 1.3;

const TWO_WHEELER_MIN_INR = 15;
const TWO_WHEELER_MAX_INR = 240;

const CAR_MIN_INR = 30;
const CAR_MAX_INR = 450;

const OSRM_ROUTE_URL = 'https://router.project-osrm.org/route/v1/driving';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface PlaceInput {
  name: string;
  lat?: number;
  lng?: number;
}

export interface RouteEstimate {
  distanceKm: number;
  durationMins: number;
  avgSpeedKmh: number;
  source: 'osrm' | 'haversine';
}

export interface CostShareBreakdown {
  distanceKm: number;
  durationMins: number;
  avgSpeedKmh: number;
  baseSplitInr: number;
  recommendedShareInr: number;
  effectiveMultiplier: number;
  wasCapped: boolean;
  isRushHour: boolean;
}

export const CANONICAL_PLACE_COORDS: Record<string, LatLngPoint> = {
  'presidency university': { lat: 13.1686, lng: 77.5354 },
  'presidency university campus': { lat: 13.1686, lng: 77.5354 },
  'presidency university main gate': { lat: 13.1686, lng: 77.5354 },
  'presidency university rajan kunte': { lat: 13.1686, lng: 77.5354 },
  'rajanukunte': { lat: 13.1731, lng: 77.5542 },
  'rajan kunte': { lat: 13.1731, lng: 77.5542 },
  'rajan kunte circle': { lat: 13.1731, lng: 77.5542 },
  'bmsit': { lat: 13.1339, lng: 77.5674 },
  'yelahanka': { lat: 13.1007, lng: 77.5963 },
  'yelahanka new town': { lat: 13.0975, lng: 77.5835 },
  'yelahanka nes office': { lat: 13.1032, lng: 77.5941 },
  'nes office': { lat: 13.1032, lng: 77.5941 },
  'kogilu cross': { lat: 13.0853, lng: 77.6114 },
  'bagalur cross': { lat: 13.1288, lng: 77.6245 },
  'hebbal': { lat: 13.0358, lng: 77.5970 },
  'hebbal flyover': { lat: 13.0358, lng: 77.5970 },
  'manyata tech park': { lat: 13.0451, lng: 77.6266 },
  'kempegowda international airport': { lat: 13.1986, lng: 77.7066 },
  'bial': { lat: 13.1986, lng: 77.7066 },
  'majestic': { lat: 12.9767, lng: 77.5713 },
  'mg road': { lat: 12.9756, lng: 77.6066 },
  'indiranagar': { lat: 12.9784, lng: 77.6408 },
  'koramangala': { lat: 12.9352, lng: 77.6245 },
  'banshankari': { lat: 12.9255, lng: 77.5468 },
  'banashankari': { lat: 12.9255, lng: 77.5468 },
  'whitefield': { lat: 12.9698, lng: 77.7500 },
  'electronic city': { lat: 12.8452, lng: 77.6602 },
};

export function haversineKm(a: LatLngPoint, b: LatLngPoint): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function roundToNearest5(value: number): number {
  return Math.round(value / 5) * 5;
}

function isBengaluruPeakHour(date: Date | null): boolean {
  if (!date || Number.isNaN(date.getTime())) return false;
  if (date.getDay() === 0) return false;
  const hour = date.getHours() + date.getMinutes() / 60;
  return (hour >= 8 && hour <= 11) || (hour >= 17 && hour <= 20.5);
}

function isNightWindow(date: Date | null): boolean {
  if (!date || Number.isNaN(date.getTime())) return false;
  const hour = date.getHours();
  return hour >= 22 || hour < 5;
}

function calibrateBengaluruDuration(
  distanceKm: number,
  rawOsrmMins: number,
  departureDate: Date | null = new Date()
): { durationMins: number; avgSpeedKmh: number } {
  const peak = isBengaluruPeakHour(departureDate);
  const night = isNightWindow(departureDate);

  const targetMaxSpeed = night ? 34 : peak ? 17.5 : 23.5;
  const targetMinSpeed = peak ? 12.5 : 16.5;

  const rawSpeed = rawOsrmMins > 0 ? (distanceKm / rawOsrmMins) * 60 : targetMaxSpeed;
  const calibratedSpeed = Math.max(
    targetMinSpeed,
    Math.min(targetMaxSpeed, rawSpeed * (peak ? 0.46 : 0.62))
  );

  const junctionOverheadMins = Math.round(distanceKm / 2.5);
  const durationMins = Math.max(
    6,
    Math.round((distanceKm / calibratedSpeed) * 60) + junctionOverheadMins
  );
  const avgSpeedKmh = Number(((distanceKm / durationMins) * 60).toFixed(1));
  return { durationMins, avgSpeedKmh };
}

function resolveCoords(place: PlaceInput): LatLngPoint | null {
  const normalized = (place.name || '')
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .replace(/[^a-z0-9&\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (CANONICAL_PLACE_COORDS[normalized]) return CANONICAL_PLACE_COORDS[normalized];
  for (const [key, coords] of Object.entries(CANONICAL_PLACE_COORDS)) {
    if (normalized === key || normalized.includes(key) || key.includes(normalized)) {
      return coords;
    }
  }
  if (
    typeof place.lat === 'number' &&
    typeof place.lng === 'number' &&
    Number.isFinite(place.lat) &&
    Number.isFinite(place.lng) &&
    place.lat !== 0 &&
    place.lng !== 0
  ) {
    return { lat: place.lat, lng: place.lng };
  }
  return null;
}

export async function estimateRoadRoute(
  origin: PlaceInput,
  destination: PlaceInput,
  departureDate: Date | null = new Date(),
  signal?: AbortSignal
): Promise<RouteEstimate> {
  const originCoords = resolveCoords(origin);
  const destCoords = resolveCoords(destination);

  if (!originCoords || !destCoords) {
    const calibrated = calibrateBengaluruDuration(8.0, 16, departureDate);
    return { distanceKm: 8.0, ...calibrated, source: 'haversine' };
  }

  try {
    const url = `${OSRM_ROUTE_URL}/${originCoords.lng},${originCoords.lat};${destCoords.lng},${destCoords.lat}?overview=false`;
    const res = await fetch(url, { signal });
    if (res.ok) {
      const data = await res.json();
      const route = data?.routes?.[0];
      if (typeof route?.distance === 'number' && route.distance > 0) {
        const distanceKm = Math.max(1, Number((route.distance / 1000).toFixed(1)));
        const rawOsrmMins =
          typeof route.duration === 'number' ? route.duration / 60 : distanceKm * 1.6;
        return {
          distanceKm,
          ...calibrateBengaluruDuration(distanceKm, rawOsrmMins, departureDate),
          source: 'osrm',
        };
      }
    }
  } catch {
    // Fall back to road-factored Haversine
  }

  const straightKm = haversineKm(originCoords, destCoords);
  const roadKm = Math.max(1.5, Number((straightKm * 1.32).toFixed(1)));
  return {
    distanceKm: roadKm,
    ...calibrateBengaluruDuration(roadKm, (roadKm / 32) * 60, departureDate),
    source: 'haversine',
  };
}

export function calculateCostShare(params: {
  route: RouteEstimate;
  vehicleType: VehicleType;
  departureDate?: Date | null;
  includeTollSplit?: boolean;
  seatsOffered?: number;
  demandRatio?: number;
  isRaining?: boolean;
}): CostShareBreakdown {
  const {
    route,
    vehicleType,
    departureDate = new Date(),
    includeTollSplit = false,
    seatsOffered = 1,
    demandRatio = 1.0,
    isRaining = false,
  } = params;

  const isTwoWheeler = vehicleType === 'two_wheeler';
  const isRushHour = isBengaluruPeakHour(departureDate);

  const minFloor = isTwoWheeler ? TWO_WHEELER_MIN_INR : CAR_MIN_INR;
  const maxCeiling = isTwoWheeler ? TWO_WHEELER_MAX_INR : CAR_MAX_INR;
  const freeFlowMins = (route.distanceKm / 26) * 60;
  const crawlMins = Math.max(0, route.durationMins - freeFlowMins);

  const seatDivisor = isTwoWheeler ? 1 : Math.max(1, Math.min(3, seatsOffered) * 0.65);

  const rawBaseSplit = isTwoWheeler
    ? 10 + route.distanceKm * 3.6 + crawlMins * 0.25
    : (25 + route.distanceKm * 8.5 + crawlMins * 0.55) / seatDivisor;

  const baseSplitInr = Math.max(minFloor, roundToNearest5(rawBaseSplit));

  let dynamicDelta = 0;

  if (route.avgSpeedKmh < 19 && crawlMins >= 5) {
    dynamicDelta += Math.max(5, roundToNearest5((crawlMins / 10) * (isTwoWheeler ? 4 : 7)));
  }

  if (demandRatio >= 1.8) {
    dynamicDelta += Math.max(5, roundToNearest5(baseSplitInr * 0.14));
  } else if (demandRatio >= 1.25) {
    dynamicDelta += Math.max(5, roundToNearest5(baseSplitInr * 0.08));
  } else if (isRushHour) {
    dynamicDelta += Math.max(5, roundToNearest5(baseSplitInr * 0.09));
  }

  if (isRaining) {
    dynamicDelta += Math.max(5, roundToNearest5(baseSplitInr * (isTwoWheeler ? 0.15 : 0.1)));
  }

  const maxLegalSubtotal = Math.max(
    baseSplitInr,
    roundToNearest5(baseSplitInr * MAX_LEGAL_DYNAMIC_MULTIPLIER)
  );
  const legalCappedSubtotal = Math.min(baseSplitInr + dynamicDelta, maxLegalSubtotal);
  const tollAdd = includeTollSplit ? NH44_TOLL_SHARE_INR : 0;
  const recommendedShareInr = Math.max(
    minFloor,
    Math.min(maxCeiling, legalCappedSubtotal + tollAdd)
  );

  return {
    distanceKm: route.distanceKm,
    durationMins: route.durationMins,
    avgSpeedKmh: route.avgSpeedKmh,
    baseSplitInr,
    recommendedShareInr,
    effectiveMultiplier: Number((legalCappedSubtotal / baseSplitInr).toFixed(2)),
    wasCapped: baseSplitInr + dynamicDelta > legalCappedSubtotal,
    isRushHour,
  };
}
