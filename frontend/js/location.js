export function currentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      return reject(new Error("Location is not supported in this browser."));
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({
        lat: coords.latitude,
        lng: coords.longitude,
        accuracy: coords.accuracy
      }),
      (error) => reject(new Error(
        error.code === 1
          ? "Location permission denied. Allow location access or search for a place."
          : error.code === 2
          ? "Your device could not determine a location. Try again outdoors or search for a place."
          : "Location request timed out. Try again."
      )),
      { timeout: 20000, enableHighAccuracy: true, maximumAge: 0 }
    );
  });
}

export function nearest(spots, here) {
  const toRad = (degrees) => degrees * Math.PI / 180;
  const distanceKm = (spot) => {
    const lat1 = Number(here.lat), lon1 = Number(here.lng);
    const lat2 = Number(spot.lat), lon2 = Number(spot.lng);

    if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return Infinity;

    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;

    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };

  return spots
    .map((spot) => ({ ...spot, km: distanceKm(spot) }))
    .filter((spot) => Number.isFinite(spot.km))
    .sort((a, b) => a.km - b.km);
}

// Real places from OpenStreetMap Nominatim.
export async function searchPlaces(query) {
  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(query)}`
  );

  if (!response.ok) throw new Error("Place search is unavailable right now.");

  return (await response.json()).map((p) => ({
    full: p.display_name.slice(0, 90),
    name: p.display_name.split(",").slice(0, 2).join(",").trim().slice(0, 60),
    lat: Number(p.lat),
    lng: Number(p.lon)
  }));
}
