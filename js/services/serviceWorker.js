export function installServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    return;
  }

  navigator.serviceWorker
    .register("./sw.js")
    .then(() => console.info("Service Worker enregistré"))
    .catch((error) => console.error("Échec d'enregistrement du Service Worker", error));
}
