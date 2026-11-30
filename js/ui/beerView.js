const catalogue = document.querySelector("#catalogue");
const status = document.querySelector("#statut");

export function renderBeers(beers) {
  catalogue.replaceChildren();

  if (beers.length === 0) {
    const message = document.createElement("p");
    message.textContent = "Aucune bière enregistrée pour le moment.";
    catalogue.append(message);
    return;
  }

  for (const beer of beers) {
    const card = document.createElement("article");
    card.className = "carte";

    const title = document.createElement("h3");
    title.textContent = beer.name ?? "Nom non renseigné";
    card.append(title);

    const description = document.createElement("p");
    description.textContent = beer.description || "Aucune description disponible.";
    card.append(description);

    const alcohol = document.createElement("p");
    alcohol.textContent = `Taux d'alcool : ${beer.abv ?? "inconnu"}%`;
    card.append(alcohol);

    const ibu = document.createElement("p");
    ibu.textContent = `IBU : ${beer.ibu ?? "inconnu"}`;
    card.append(ibu);

    catalogue.append(card);
  }
}

export function setStatus(message) {
  status.textContent = message;
}

export function showView(view) {
  const library = document.querySelector("#vue-library");
  const add = document.querySelector("#vue-ajout");
  const showLibrary = view !== "add";

  library.hidden = !showLibrary;
  add.hidden = showLibrary;

  if (showLibrary) {
    document.querySelector("#titre-library").focus({ preventScroll: true });
  } else {
    document.querySelector("#titre-ajout").focus({ preventScroll: true });
    document.querySelector("#biere-nom").focus();
  }
}

export function setNetworkStatus(isOnline) {
  document.querySelector("#etat-reseau").textContent = isOnline
    ? "En ligne"
    : "Hors ligne — vos bières enregistrées restent disponibles.";
}
