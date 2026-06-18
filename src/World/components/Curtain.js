import * as THREE from 'three';

class Curtain {
  constructor(physics) {
    this.physics = physics;
    this.group = new THREE.Group();
    this.group.name = 'roller-blind';

    // Materials
    const fabricMat = new THREE.MeshStandardMaterial({
      color: 0xe5dec9, // Sandy beige fabric
      roughness: 0.95,
      metalness: 0.0,
      side: THREE.DoubleSide
    });

    const metalBarMat = new THREE.MeshStandardMaterial({
      color: 0x333333, // Dark grey anodized metal
      roughness: 0.4,
      metalness: 0.7
    });

    // 1. Static Top Roll Bar (mount structure)
    const topBarGeo = new THREE.CylinderGeometry(0.08, 0.08, 6.2, 16);
    topBarGeo.rotateZ(Math.PI / 2); // align horizontally
    const topBar = new THREE.Mesh(topBarGeo, metalBarMat);
    topBar.position.set(0, 7.1, -9.7);
    topBar.castShadow = true;
    this.group.add(topBar);

    // 2. Curtain Sheet Mesh (Box geometry for physical thickness/shadows)
    const sheetGeo = new THREE.BoxGeometry(6.0, 5.0, 0.04);
    this.sheet = new THREE.Mesh(sheetGeo, fabricMat);
    // Position of sheet center initially (corresponds to fully down position)
    this.sheet.position.set(0, 4.5, -9.7);
    this.sheet.castShadow = true;
    this.sheet.receiveShadow = true;
    this.group.add(this.sheet);

    // 3. Bottom Pull Weight Bar (attached as a child of the sheet so it moves with it)
    const bottomBarGeo = new THREE.CylinderGeometry(0.06, 0.06, 6.1, 16);
    bottomBarGeo.rotateZ(Math.PI / 2);
    const bottomBar = new THREE.Mesh(bottomBarGeo, metalBarMat);
    // Positioned at the very bottom edge of the 5-unit tall sheet (y = -2.5 relative)
    bottomBar.position.set(0, -2.5, 0);
    bottomBar.castShadow = true;
    this.sheet.add(bottomBar);

    // 4. Register kinematic body in Rapier
    // The sheet mesh is the one that maps to the rigid body
    this.body = this.physics.addKinematicBox(
      this.sheet,
      new THREE.Vector3(6.0, 5.0, 0.04),
      this.sheet.position
    );

    // Animation state
    this.isPaused = false;
    this.speed = 1.0;
    this.internalTime = 0.0;
  }

  /**
   * Update the curtain's position using Rapier kinematic translations
   * @param {number} dt delta time in seconds
   */
  tick(dt) {
    if (this.isPaused) return;

    // Advance local timer using speed multiplier
    this.internalTime += dt * this.speed;

    // Sine wave oscillation between y = 4.5 (fully down) and y = 9.5 (fully up)
    // Formula: y = Center + Amplitude * sin(omega * t)
    // We want a slow, smooth cycle
    const yCenter = 7.0;
    const yAmp = 2.4; // oscillates between 4.6 and 9.4
    const omega = 0.4; // slow angular speed
    
    const nextY = yCenter - yAmp * Math.cos(omega * this.internalTime);

    // Update position in Rapier using setNextKinematicTranslation
    // This moves the rigid body, which in turn syncs the Three.js mesh
    const translation = { x: 0.0, y: nextY, z: -9.7 };
    this.body.setNextKinematicTranslation(translation);
  }

  /**
   * Pause/Resume curtain movement
   */
  togglePlayPause() {
    this.isPaused = !this.isPaused;
    return this.isPaused;
  }

  /**
   * Set animation speed multiplier
   */
  setSpeed(speed) {
    this.speed = speed;
  }

  /**
   * Set the height directly (can be used if manually overriding)
   * @param {number} nextY 
   */
  setHeight(nextY) {
    const translation = { x: 0.0, y: nextY, z: -9.7 };
    this.body.setNextKinematicTranslation(translation);
  }
}

export { Curtain };
