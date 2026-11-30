import { installServiceWorker } from "./services/serviceWorker.js";
import { startBeerApp } from "./app/beerController.js";

installServiceWorker();
startBeerApp();
