import * as THREE from "three";
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { Camera } from './components/Camera.js';
import { Scene } from './components/Scene.js';
import { Floor } from './components/Floor.js';
import { Light } from './components/Light.js';
import { Room } from './components/Room.js';
import { Models } from './components/Models.js';
import { Lamp } from './components/Lamp.js';
import { Curtain } from './components/Curtain.js';

import { Renderer } from './systems/Renderer.js';
import { Resizer } from './systems/Resizer.js';
import { Physics } from './systems/Physics.js';

import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

// Module-scoped variables
let camera;
let renderer;
let scene;
let controls;
let resizer;
let physics;
let models;

class World {
  constructor(container) {
    // 1. Core Systems
    camera = Camera.create();
    renderer = Renderer.create();
    container.append(renderer.domElement);
    
    scene = Scene.create();
    
    // Setup OrbitControls
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.05; // prevent going below floor
    
    // Handle window resizing
    resizer = new Resizer(container, camera, renderer);
    
    // Initialize Physics Engine (Rapier)
    physics = new Physics();
    
    // 2. Groups to keep scene clean
    this.activeGroup = new THREE.Group();
    scene.add(this.activeGroup);
    
    this.models = new Models();
    this.currentSceneName = 'scene1';
    this.clock = new THREE.Clock();

    // References to active components
    this.curtain = null;
    this.lamp = null;
    this.directionalLight = null;
    this.ambientLight = null;
    this.spawnedMeshes = [];

    // Bind UI HUD controls
    this.bindUI();
  }

  /**
   * Async initialization: load HDR background and all GLTF models
   */
  async init() {
    // 1. Load HDR Environment for reflections and lighting
    await new Promise((resolve) => {
      new HDRLoader().load(
        'src/World/assets/textures/backgrounds/quarry_01_1k.hdr', 
        (texture) => {
          texture.mapping = THREE.EquirectangularReflectionMapping;
          scene.environment = texture; // apply to PBR reflection map
          scene.background = new THREE.Color(0x101014); // Solid dark backdrop
          resolve();
        },
        undefined,
        (err) => {
          console.error("HDR Env load failed, falling back:", err);
          resolve(); // resolve anyway to boot project
        }
      );
    });

    // 2. Load 3D Models
    const progressLabel = document.querySelector('#loading-overlay p');
    await this.models.loadAll((loaded, total, name) => {
      if (progressLabel) {
        progressLabel.textContent = `Carregando modelos: ${name} (${loaded}/${total})`;
      }
    });

    // 3. Load the default scene (Scene 1)
    this.loadScene('scene1');
  }

  /**
   * Load and compile scene components
   * @param {string} sceneName 'scene1' or 'scene2'
   */
  loadScene(sceneName) {
    this.currentSceneName = sceneName;
    
    // 1. Cleanup old objects
    this.cleanupActiveScene();

    // 2. Add physical floor barrier
    const floorMesh = sceneName === 'scene1' 
      ? Floor.createTileFloor(30, 30, 2.5) 
      : Floor.createWoodFloor(30, 30);
    this.activeGroup.add(floorMesh);
    
    // Floor collider (30x30 cuboid, 0.2 thick, centered slightly below surface)
    physics.addStaticBox(
      floorMesh, 
      new THREE.Vector3(30, 0.2, 30), 
      new THREE.Vector3(0, -0.1, 0)
    );

    // 3. Setup lighting and room components based on scene
    if (sceneName === 'scene1') {
      this.setupScene1();
    } else {
      this.setupScene2();
    }
    
    // 4. Force renderer and shadow update
    renderer.shadowMap.needsUpdate = true;
  }

  /**
   * Setup Cena Obrigatória (Scene 1)
   */
  setupScene1() {
    // Room walls and window sills
    const roomData = Room.createScene1Room();
    this.activeGroup.add(roomData.group);
    
    // Register wall colliders
    roomData.colliders.forEach(c => {
      physics.addStaticBox(c.mesh, c.size, c.position);
    });

    // Lights
    this.ambientLight = Light.createAmbientLight(0xffffff, 0.35);
    this.activeGroup.add(this.ambientLight);

    // Sunlight directional light
    this.directionalLight = Light.createDirectionalLight(-3, 7, -11, 0xffeedd, 1.2);
    // Point directional light towards center of sofa/armchair area
    const targetObj = new THREE.Object3D();
    targetObj.position.set(0, 1.5, -1);
    this.activeGroup.add(targetObj);
    this.directionalLight.target = targetObj;
    
    // High-quality shadows
    this.directionalLight.shadow.mapSize.width = 1024;
    this.directionalLight.shadow.mapSize.height = 1024;
    this.directionalLight.shadow.camera.near = 0.5;
    this.directionalLight.shadow.camera.far = 20;
    this.directionalLight.shadow.bias = -0.0005;
    
    this.activeGroup.add(this.directionalLight);

    // Sofa (with cushions)
    const sofa = this.models.get('sofa');
    if (sofa) {
      sofa.position.set(-1.5, 0, -2);
      sofa.scale.set(1.3, 1.3, 1.3);
      sofa.rotation.y = 0.1; // slight aesthetic rotation
      this.activeGroup.add(sofa);
      
      // Sofa physical box collider (approximate sofa volume)
      physics.addStaticBox(
        sofa,
        new THREE.Vector3(3.2, 1.2, 1.5),
        new THREE.Vector3(-1.5, 0.6, -2),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.1)
      );
    }

    // Armchair
    const armchair = this.models.get('armchair');
    if (armchair) {
      armchair.position.set(2.5, 0, -0.5);
      armchair.scale.set(1.1, 1.1, 1.1);
      armchair.rotation.y = -Math.PI / 4.5;
      this.activeGroup.add(armchair);
      
      physics.addStaticBox(
        armchair,
        new THREE.Vector3(1.1, 0.9, 1.1),
        new THREE.Vector3(2.5, 0.45, -0.5),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 4.5)
      );
    }

    // Plant (Monstera)
    const plant = this.models.get('plant');
    if (plant) {
      plant.position.set(-4.5, 0, -4);
      plant.scale.set(1.8, 1.8, 1.8);
      plant.rotation.y = 0.5;
      this.activeGroup.add(plant);
      
      physics.addStaticBox(
        plant,
        new THREE.Vector3(1.2, 1.8, 1.2),
        new THREE.Vector3(-4.5, 0.9, -4)
      );
    }

    // Air Conditioner
    const aircon = this.models.get('aircon');
    if (aircon) {
      aircon.position.set(0, 8.0, -9.75);
      aircon.scale.set(1.2, 1.2, 1.2);
      this.activeGroup.add(aircon);
      
      // AC physical body
      physics.addStaticBox(
        aircon,
        new THREE.Vector3(1.5, 0.5, 0.4),
        new THREE.Vector3(0, 8.0, -9.75)
      );
    }

    // Custom Lamp (built from scratch)
    this.lamp = new Lamp(new THREE.Vector3(4, 0, -3.5));
    this.activeGroup.add(this.lamp.group);
    
    // Sync HUD Lamp controls values
    const powerBtn = document.getElementById('btn-toggle-lamp');
    const intensitySlider = document.getElementById('slider-lamp-intensity');
    const colorPicker = document.getElementById('picker-lamp-color');

    this.lamp.setPower(powerBtn.classList.contains('active'));
    this.lamp.setIntensity(parseFloat(intensitySlider.value));
    this.lamp.setColor(colorPicker.value);

    // Kinematic Curtain
    this.curtain = new Curtain(physics);
    this.activeGroup.add(this.curtain.group);

    // Show curtain controls in HUD
    document.getElementById('curtain-controls-section').style.display = 'flex';

    // Set camera viewpoint for Scene 1 (warm, diagonal framing of lounge corner)
    camera.position.set(-3, 4.5, 8);
    controls.target.set(0.5, 2, -1.5);
    controls.update();
  }

  /**
   * Setup Opção 2 Lounge (Scene 2)
   */
  setupScene2() {
    // Room walls and platform steps
    const roomData = Room.createScene2Room();
    this.activeGroup.add(roomData.group);
    
    // Register architectural colliders (walls, steps)
    roomData.colliders.forEach(c => {
      physics.addStaticBox(c.mesh, c.size, c.position);
    });

    // Lights
    this.ambientLight = Light.createAmbientLight(0xffa550, 0.35); // warm orange ambient glow
    this.activeGroup.add(this.ambientLight);

    // Soft moonlight directional light streaming from the glass window
    this.directionalLight = Light.createDirectionalLight(-8, 6, -11, 0x88bbff, 1.0);
    const targetObj = new THREE.Object3D();
    targetObj.position.set(1.5, 2, -2);
    this.activeGroup.add(targetObj);
    this.directionalLight.target = targetObj;
    
    this.directionalLight.shadow.mapSize.width = 1024;
    this.directionalLight.shadow.mapSize.height = 1024;
    this.directionalLight.shadow.camera.near = 0.5;
    this.directionalLight.shadow.camera.far = 22;
    this.directionalLight.shadow.bias = -0.0005;

    this.activeGroup.add(this.directionalLight);

    // Sofa (WITHOUT cushions)
    const sofa = this.models.get('sofa');
    if (sofa) {
      // Traverse sofa meshes and hide cushions/leather seat elements
      sofa.traverse(node => {
        if (node.isMesh) {
          const nameLower = node.name.toLowerCase();
          const matName = node.material && node.material.name ? node.material.name.toLowerCase() : '';
          
          // Hide meshes that relate to cushions or leather
          if (nameLower.includes('cushion') || 
              nameLower.includes('pillow') || 
              nameLower.includes('leder') || 
              nameLower.includes('cush') ||
              matName.includes('leder') || 
              matName.includes('cushion')) {
            node.visible = false;
          }
        }
      });
      
      sofa.position.set(-2.5, 0, -2);
      sofa.scale.set(1.3, 1.3, 1.3);
      sofa.rotation.y = 0.1;
      this.activeGroup.add(sofa);
      
      // Sofa frame collider (slightly thinner since cushions are gone)
      physics.addStaticBox(
        sofa,
        new THREE.Vector3(3.2, 0.5, 1.5),
        new THREE.Vector3(-2.5, 0.25, -2),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.1)
      );
    }

    // Yellow Puff (from asset)
    const puff = this.models.get('puff');
    if (puff) {
      puff.position.set(2.0, 0, -1.5);
      puff.scale.set(1.3, 1.3, 1.3);
      puff.rotation.y = 0.2;
      this.activeGroup.add(puff);
      
      physics.addStaticBox(
        puff,
        new THREE.Vector3(1.1, 0.65, 1.1),
        new THREE.Vector3(2.0, 0.32, -1.5)
      );
    }

    // Plant sitting on bottom step of platform
    const plant = this.models.get('plant');
    if (plant) {
      // Sitting on platform Step 1 (y = 0.6)
      plant.position.set(5.5, 0.6, -4.5);
      plant.scale.set(1.5, 1.5, 1.5);
      plant.rotation.y = -0.3;
      this.activeGroup.add(plant);
      
      physics.addStaticBox(
        plant,
        new THREE.Vector3(1.0, 1.5, 1.0),
        new THREE.Vector3(5.5, 1.35, -4.5)
      );
    }

    // Custom Lamp
    this.lamp = new Lamp(new THREE.Vector3(4, 0, -3.5));
    this.activeGroup.add(this.lamp.group);
    
    // Sync HUD Lamp values
    const powerBtn = document.getElementById('btn-toggle-lamp');
    const intensitySlider = document.getElementById('slider-lamp-intensity');
    const colorPicker = document.getElementById('picker-lamp-color');

    this.lamp.setPower(powerBtn.classList.contains('active'));
    this.lamp.setIntensity(parseFloat(intensitySlider.value));
    this.lamp.setColor(colorPicker.value);

    // Hide curtain controls in HUD since Scene 2 has no curtain
    document.getElementById('curtain-controls-section').style.display = 'none';

    // Set camera viewpoint for Scene 2
    camera.position.set(-4, 5.5, 8.5);
    controls.target.set(1.0, 2.0, -1.5);
    controls.update();
  }

  /**
   * Spawn a dynamic physical sphere in front of the window
   */
  spawnSphere() {
    const radius = 0.25 + Math.random() * 0.15;
    const geo = new THREE.SphereGeometry(radius, 32, 32);
    
    // Shiny glass/metal physical material
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(Math.random(), 0.85, 0.55),
      roughness: 0.1,
      metalness: 0.85
    });
    
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    
    // Position it above the scene, slightly offset
    const spawnX = (Math.random() - 0.5) * 4.0;
    const spawnY = 8.5;
    const spawnZ = -8.0 + (Math.random() - 0.5) * 2.0;
    mesh.position.set(spawnX, spawnY, spawnZ);
    
    this.activeGroup.add(mesh);
    this.spawnedMeshes.push(mesh);

    // Register in Rapier physics with a slight downward/forward velocity push
    const initialVel = new THREE.Vector3((Math.random() - 0.5) * 2.0, -3.0, 1.0 + Math.random() * 2.0);
    physics.addDynamicSphere(mesh, radius, mesh.position, initialVel);
  }

  /**
   * Spawn a dynamic physical box above the scene
   */
  spawnCube() {
    const size = 0.4 + Math.random() * 0.3;
    const geo = new THREE.BoxGeometry(size, size, size);
    
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color().setHSL(Math.random(), 0.75, 0.5),
      roughness: 0.4,
      metalness: 0.1
    });
    
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    
    const spawnX = (Math.random() - 0.5) * 4.0;
    const spawnY = 8.5;
    const spawnZ = -8.0 + (Math.random() - 0.5) * 2.0;
    mesh.position.set(spawnX, spawnY, spawnZ);
    
    this.activeGroup.add(mesh);
    this.spawnedMeshes.push(mesh);

    // Register in Rapier physics
    const initialVel = new THREE.Vector3((Math.random() - 0.5) * 2.0, -3.0, 1.0 + Math.random() * 2.0);
    physics.addDynamicBox(mesh, new THREE.Vector3(size, size, size), mesh.position, initialVel);
  }

  /**
   * Clear all spawned dynamic objects
   */
  clearSpawnedObjects() {
    this.spawnedMeshes.forEach(mesh => {
      physics.removeObject(mesh);
      this.activeGroup.remove(mesh);
      mesh.geometry.dispose();
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach(m => m.dispose());
      } else {
        mesh.material.dispose();
      }
    });
    this.spawnedMeshes = [];
  }

  /**
   * Clean up all loaded elements inside the active group
   */
  cleanupActiveScene() {
    // Clear physics tracking
    physics.clear();
    this.spawnedMeshes = [];
    this.curtain = null;
    this.lamp = null;

    // Remove and dispose meshes
    const disposeNode = (node) => {
      if (node.geometry) node.geometry.dispose();
      if (node.material) {
        if (Array.isArray(node.material)) {
          node.material.forEach(m => m.dispose());
        } else {
          node.material.dispose();
        }
      }
    };

    while (this.activeGroup.children.length > 0) {
      const child = this.activeGroup.children[0];
      child.traverse(disposeNode);
      this.activeGroup.remove(child);
    }
  }

  /**
   * Bind event listeners for custom HTML controls
   */
  bindUI() {
    // 1. Scene Switchers
    const btnS1 = document.getElementById('btn-scene-1');
    const btnS2 = document.getElementById('btn-scene-2');

    btnS1.addEventListener('click', () => {
      if (this.currentSceneName === 'scene1') return;
      btnS1.classList.add('active');
      btnS2.classList.remove('active');
      this.loadScene('scene1');
    });

    btnS2.addEventListener('click', () => {
      if (this.currentSceneName === 'scene2') return;
      btnS2.classList.add('active');
      btnS1.classList.remove('active');
      this.loadScene('scene2');
    });

    // 2. Curtain play/pause and speed
    const btnToggleCurtain = document.getElementById('btn-toggle-curtain');
    btnToggleCurtain.addEventListener('click', () => {
      if (this.curtain) {
        const isPaused = this.curtain.togglePlayPause();
        btnToggleCurtain.textContent = isPaused ? "Iniciar Cortina" : "Pausar Cortina";
        btnToggleCurtain.classList.toggle('active', isPaused);
      }
    });

    const sliderSpeed = document.getElementById('slider-curtain-speed');
    const speedVal = document.getElementById('curtain-speed-val');
    sliderSpeed.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      speedVal.textContent = `${val.toFixed(1)}x`;
      if (this.curtain) {
        this.curtain.setSpeed(val);
      }
    });

    // 3. Lamp Power, Intensity, Color
    const btnToggleLamp = document.getElementById('btn-toggle-lamp');
    btnToggleLamp.addEventListener('click', () => {
      const isOff = btnToggleLamp.classList.contains('active'); // currently off
      btnToggleLamp.classList.toggle('active');
      btnToggleLamp.textContent = isOff ? "Luminária Ativa" : "Desligar";
      
      if (this.lamp) {
        this.lamp.setPower(!isOff);
      }
    });

    const sliderIntensity = document.getElementById('slider-lamp-intensity');
    const intensityVal = document.getElementById('lamp-intensity-val');
    sliderIntensity.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      intensityVal.textContent = val.toFixed(1);
      if (this.lamp) {
        this.lamp.setIntensity(val);
      }
    });

    const colorPicker = document.getElementById('picker-lamp-color');
    colorPicker.addEventListener('input', (e) => {
      const colorHex = e.target.value;
      if (this.lamp) {
        this.lamp.setColor(colorHex);
      }
    });

    // 4. Rapier Spawning
    document.getElementById('btn-spawn-sphere').addEventListener('click', () => {
      this.spawnSphere();
    });

    document.getElementById('btn-spawn-cube').addEventListener('click', () => {
      this.spawnCube();
    });

    document.getElementById('btn-clear-physics').addEventListener('click', () => {
      this.clearSpawnedObjects();
    });
  }

  /**
   * Start rendering and physics loop
   */
  start() {
    renderer.setAnimationLoop(() => {
      // Calculate delta time
      const dt = this.clock.getDelta();

      // 1. Advance Rapier physics simulation
      physics.step(dt);

      // 2. Animate curtain if present in active scene
      if (this.curtain) {
        this.curtain.tick(dt);
      }

      // 3. Update OrbitControls damping
      controls.update();

      // 4. Render main camera scene
      renderer.render(scene, camera);
    });
  }
}

export { World };
