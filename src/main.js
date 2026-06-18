import RAPIER from '@dimforge/rapier3d-compat';
import { World } from './World/World.js';

async function main() {
  try {
    // 1. Initialize Rapier WebAssembly compatibility layer
    await RAPIER.init();
    console.log("Rapier physics engine successfully initialized.");

    // 2. Get a reference to the container element
    const container = document.querySelector('#scene-container');
    if (!container) {
      throw new Error("Canvas container '#scene-container' not found in DOM.");
    }

    // 3. Create an instance of the World app
    const world = new World(container);

    // 4. Load models, assets, and initialize the default scene
    await world.init();

    // 5. Hide loading overlay and start the animation loop
    const loader = document.getElementById('loading-overlay');
    if (loader) {
      loader.classList.add('fade-out');
    }

    world.start();

  } catch (error) {
    console.error("Critical error starting World App:", error);
    const loaderText = document.querySelector('#loading-overlay p');
    if (loaderText) {
      loaderText.textContent = "Erro ao iniciar a aplicação 3D: " + error.message;
      loaderText.style.color = "#ef4444";
    }
  }
}

main();
