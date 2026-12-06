export interface MapboxPlace {
  id: string;
  place_name: string;
  lat: number;
  lng: number;
}

export const DEFAULT_CENTER = {
  lat: 7.0731, // Davao City, Davao Region
  lng: 125.6128,
};

export const getMapboxToken = (): string =>
  (process.env.REACT_APP_MAPBOX_ACCESS_TOKEN || '').trim();

export async function searchMapboxPlaces(
  query: string,
  signal?: AbortSignal
): Promise<MapboxPlace[]> {
  const token = getMapboxToken();
  const trimmed = query.trim();
  if (!token || trimmed.length < 2) return [];

  const url =
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(trimmed)}.json` +
    `?access_token=${encodeURIComponent(token)}` +
    `&country=ph&proximity=${DEFAULT_CENTER.lng},${DEFAULT_CENTER.lat}&autocomplete=true&limit=5`;

  const response = await fetch(url, { signal });
  if (!response.ok) return [];

  const data = await response.json();
  const features = Array.isArray(data.features) ? data.features : [];

  return features
    .filter((f: any) => Array.isArray(f.center) && f.center.length >= 2)
    .map((f: any) => ({
      id: String(f.id || f.place_name),
      place_name: String(f.place_name || f.text || ''),
      lng: Number(f.center[0]),
      lat: Number(f.center[1]),
    }));
}

export async function reverseGeocodeMapbox(
  lat: number,
  lng: number,
  signal?: AbortSignal
): Promise<string> {
  const fallback = `Location: ${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  const token = getMapboxToken();
  if (!token) return fallback;

  try {
    const url =
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json` +
      `?access_token=${encodeURIComponent(token)}&limit=1`;

    const response = await fetch(url, { signal });
    if (!response.ok) return fallback;

    const data = await response.json();
    return data?.features?.[0]?.place_name || fallback;
  } catch {
    return fallback;
  }
}
