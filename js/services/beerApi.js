const API_BASE = "https://punkapi.dev/api/v3";

async function requestBeers(path) {
  const response = await fetch(`${API_BASE}${path}`);

  if (!response.ok) {
    throw new Error(`Erreur HTTP ${response.status}`);
  }

  return response.json();
}

export function fetchBeers() {
  return requestBeers("/beers?page=1&per_page=10");
}

export function searchBeers(name) {
  const params = new URLSearchParams({
    page: "1",
    per_page: "10",
    beer_name: name.trim().replace(/\s+/g, "_"),
  });

  return requestBeers(`/beers?${params}`);
}

export async function fetchRandomBeer() {
  const beers = await requestBeers("/beers/random");
  return Array.isArray(beers) ? beers[0] : beers;
}
