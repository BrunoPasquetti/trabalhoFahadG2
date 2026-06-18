import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

class Models {
  constructor() {
    this.loader = new GLTFLoader();
    this.cache = {};
  }

  /**
   * Load all assets concurrently
   * @param {function} onProgress callback for load status (loadedCount, totalCount, lastLoadedName)
   */
  async loadAll(onProgress) {
    const assets = [
      { name: 'sofa', path: 'src/World/assets/models/sofa/scene.gltf' },
      { name: 'aircon', path: 'src/World/assets/models/aircon/scene.gltf' },
      { name: 'armchair', path: 'src/World/assets/models/armchair/scene.gltf' },
      { name: 'plant', path: 'src/World/assets/models/plant/scene.gltf' },
      { name: 'puff', path: 'src/World/assets/models/puff/scene.gltf' }
    ];

    let loadedCount = 0;
    const promises = assets.map(asset => {
      return new Promise((resolve, reject) => {
        this.loader.load(
          asset.path,
          (gltf) => {
            // Enable shadow casting and receiving for all meshes inside the asset
            gltf.scene.traverse(node => {
              if (node.isMesh) {
                node.castShadow = true;
                node.receiveShadow = true;
                
                // Adjust material properties slightly for standard styling, ensuring materials look rich under lighting
                if (node.material) {
                  // Ensure double-sided rendering if needed, and make colors vibrant
                  node.material.shadowSide = 2; // THREE.DoubleSide
                }
              }
            });
            
            this.cache[asset.name] = gltf.scene;
            loadedCount++;
            
            if (onProgress) {
              onProgress(loadedCount, assets.length, asset.name);
            }
            resolve(gltf.scene);
          },
          undefined,
          (err) => {
            console.error(`Error loading model ${asset.name} from path ${asset.path}:`, err);
            // Don't crash the entire load if one minor asset fails, fallback to empty group
            this.cache[asset.name] = null;
            loadedCount++;
            resolve(null);
          }
        );
      });
    });

    await Promise.all(promises);
    return this.cache;
  }

  /**
   * Retrieve a clone of the cached model
   * @param {string} name 
   * @returns {THREE.Object3D|null}
   */
  get(name) {
    const original = this.cache[name];
    if (!original) {
      console.warn(`Model ${name} was not found or failed to load.`);
      return null;
    }
    return original.clone();
  }
}

export { Models };
