import {
  fetchBeers,
  fetchRandomBeer,
  searchBeers,
} from "../services/beerApi.js";
import { getAllBeers, saveBeer } from "../services/beerDb.js";
import {
  renderBeers,
  setNetworkStatus,
  setStatus,
  showView,
} from "../ui/beerView.js";

async function loadLocalBeers() {
  const beers = await getAllBeers();
  renderBeers(beers);
  return beers;
}

async function refreshCatalog() {
  setStatus("Chargement du catalogue distant…");

  try {
    const remoteBeers = await fetchBeers();

    for (const beer of remoteBeers) {
      await saveBeer(beer);
    }

    const allBeers = await getAllBeers();
    renderBeers(allBeers);
    setStatus("Catalogue mis à jour.");
  } catch (error) {
    console.error(error);
    setStatus("Le catalogue distant est indisponible. Les bières locales restent accessibles.");
  }
}

async function addLocalBeer(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const values = new FormData(form);
  const beer = {
    id: `local-${crypto.randomUUID()}`,
    name: String(values.get("name")).trim(),
    description: String(values.get("description")).trim(),
    abv: Number(values.get("abv")) || 0,
    ibu: Number(values.get("ibu")) || 0,
  };

  try {
    await saveBeer(beer);
    await loadLocalBeers();
    form.reset();
    setStatus(`« ${beer.name} » a été enregistrée sur cet appareil.`);
    showView("library");
  } catch (error) {
    console.error(error);
    setStatus("Impossible d'enregistrer cette bière.");
  }
}

async function discoverRandomBeer() {
  setStatus("Recherche d'une bière au hasard…");

  try {
    const beer = await fetchRandomBeer();
    await saveBeer(beer);
    await loadLocalBeers();
    setStatus(`« ${beer.name} » a été ajoutée à vos bières.`);
  } catch (error) {
    console.error(error);
    setStatus("La découverte aléatoire nécessite une connexion réseau.");
  }
}

async function searchCatalog(event) {
  event.preventDefault();
  const name = new FormData(event.currentTarget).get("name").trim();

  if (!name) {
    await loadLocalBeers();
    setStatus("Affichage des bières enregistrées sur cet appareil.");
    return;
  }

  setStatus("Recherche en cours…");

  try {
    const beers = await searchBeers(name);
    renderBeers(beers);
    setStatus(beers.length ? "Résultats de la recherche." : "Aucune bière trouvée.");
  } catch (error) {
    console.error(error);
    setStatus("La recherche en ligne est indisponible. Vos bières locales restent accessibles.");
  }
}

export async function startBeerApp() {
  const params = new URLSearchParams(window.location.search);
  const initialView = params.get("view") === "add" ? "add" : "library";

  showView(initialView);
  setNetworkStatus(navigator.onLine);

  window.addEventListener("online", () => setNetworkStatus(true));
  window.addEventListener("offline", () => setNetworkStatus(false));

  document.querySelector("#actualiser").addEventListener("click", refreshCatalog);
  document.querySelector("#aleatoire").addEventListener("click", discoverRandomBeer);
  document.querySelector("#recherche-form").addEventListener("submit", searchCatalog);
  document.querySelector("#ajout-form").addEventListener("submit", addLocalBeer);
  document.querySelector("#ouvrir-ajout").addEventListener("click", () => {
    history.pushState({}, "", "?view=add");
    showView("add");
  });
  document.querySelector("#annuler-ajout").addEventListener("click", () => {
    history.pushState({}, "", "?view=library");
    showView("library");
  });
  window.addEventListener("popstate", () => {
    showView(new URLSearchParams(window.location.search).get("view"));
  });

  const installButton = document.querySelector("#install");
  let installPrompt;

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    installButton.hidden = false;
  });

  installButton.addEventListener("click", async () => {
    if (!installPrompt) {
      return;
    }

    await installPrompt.prompt();
    installPrompt = null;
    installButton.hidden = true;
  });

  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    installButton.hidden = true;
  });

  try {
    const localBeers = await loadLocalBeers();
    if (localBeers.length === 0 && navigator.onLine) {
      await refreshCatalog();
    } else if (!navigator.onLine) {
      setStatus("Mode hors connexion : vos bières locales sont affichées.");
    }
  } catch (error) {
    console.error(error);
    setStatus("Impossible de lire les bières enregistrées sur cet appareil.");
  }
}
