import * as THREE from 'three';

class Room {
  /**
   * Create the room for Scene 1 (Mandatory Scene)
   * Walls: White back wall with window, dark grey right wall.
   */
  static createScene1Room() {
    const group = new THREE.Group();
    const colliders = [];

    // Materials
    const wallWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xeeeeee,
      roughness: 0.85,
      metalness: 0.05
    });

    const wallDarkMat = new THREE.MeshStandardMaterial({
      color: 0x1f232b, // dark charcoal/grey
      roughness: 0.75,
      metalness: 0.1
    });

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x111111, // dark metal frame
      roughness: 0.5,
      metalness: 0.6
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.25,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.9, // high-end refraction
      ior: 1.5,
      side: THREE.DoubleSide
    });

    // 1. Back Wall - Left Section
    const wallBackLeft = new THREE.Mesh(new THREE.BoxGeometry(7, 10, 0.5), wallWhiteMat);
    wallBackLeft.position.set(-6.5, 5, -10);
    wallBackLeft.castShadow = true;
    wallBackLeft.receiveShadow = true;
    group.add(wallBackLeft);
    colliders.push({ mesh: wallBackLeft, size: new THREE.Vector3(7, 10, 0.5), position: wallBackLeft.position });

    // 2. Back Wall - Right Section
    const wallBackRight = new THREE.Mesh(new THREE.BoxGeometry(7, 10, 0.5), wallWhiteMat);
    wallBackRight.position.set(6.5, 5, -10);
    wallBackRight.castShadow = true;
    wallBackRight.receiveShadow = true;
    group.add(wallBackRight);
    colliders.push({ mesh: wallBackRight, size: new THREE.Vector3(7, 10, 0.5), position: wallBackRight.position });

    // 3. Back Wall - Bottom Section (under window)
    const wallBackBottom = new THREE.Mesh(new THREE.BoxGeometry(6, 2, 0.5), wallWhiteMat);
    wallBackBottom.position.set(0, 1, -10);
    wallBackBottom.castShadow = true;
    wallBackBottom.receiveShadow = true;
    group.add(wallBackBottom);
    colliders.push({ mesh: wallBackBottom, size: new THREE.Vector3(6, 2, 0.5), position: wallBackBottom.position });

    // 4. Back Wall - Top Section (above window)
    const wallBackTop = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 0.5), wallWhiteMat);
    wallBackTop.position.set(0, 8.5, -10);
    wallBackTop.castShadow = true;
    wallBackTop.receiveShadow = true;
    group.add(wallBackTop);
    colliders.push({ mesh: wallBackTop, size: new THREE.Vector3(6, 3, 0.5), position: wallBackTop.position });

    // 5. Right Wall (Dark Grey)
    const wallRight = new THREE.Mesh(new THREE.BoxGeometry(0.5, 10, 20.5), wallDarkMat);
    wallRight.position.set(10, 5, 0);
    wallRight.castShadow = true;
    wallRight.receiveShadow = true;
    group.add(wallRight);
    colliders.push({ mesh: wallRight, size: new THREE.Vector3(0.5, 10, 20.5), position: wallRight.position });

    // 6. Window Glass Pane
    const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), glassMat);
    glassPane.position.set(0, 4.5, -10);
    group.add(glassPane);

    // 7. Window Frame Outline (Vertical and horizontal bars)
    const frameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5, 0.6), frameMat);
    frameLeft.position.set(-3, 4.5, -10);
    const frameRight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 5, 0.6), frameMat);
    frameRight.position.set(3, 4.5, -10);
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.2, 0.6), frameMat);
    frameTop.position.set(0, 7, -10);
    const frameBottom = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.2, 0.6), frameMat);
    frameBottom.position.set(0, 2, -10);
    const frameCenter = new THREE.Mesh(new THREE.BoxGeometry(0.15, 5, 0.5), frameMat);
    frameCenter.position.set(0, 4.5, -10);

    group.add(frameLeft, frameRight, frameTop, frameBottom, frameCenter);

    return { group, colliders };
  }

  /**
   * Create the room for Scene 2 (Option 2 Lounge)
   * Walls: Orange back wall and orange right wall.
   * Features: Large sliding glass windows, built-in stepped platform structure.
   */
  static createScene2Room() {
    const group = new THREE.Group();
    const colliders = [];

    // Materials
    const orangeWallMat = new THREE.MeshStandardMaterial({
      color: 0xe65c00, // Vibrant orange
      roughness: 0.6,
      metalness: 0.05
    });

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x222222, // Sleek black metal frame
      roughness: 0.4,
      metalness: 0.8
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.15,
      roughness: 0.05,
      metalness: 0.2,
      transmission: 0.95,
      ior: 1.52,
      side: THREE.DoubleSide
    });

    // Oak wooden platform material
    const platformMat = new THREE.MeshStandardMaterial({
      color: 0xb58c63, // Light oak/warm wood
      roughness: 0.35,
      metalness: 0.05
    });

    // 1. Back Wall - Right Solid Section
    const wallBackRight = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 0.5), orangeWallMat);
    wallBackRight.position.set(5, 5, -10);
    wallBackRight.castShadow = true;
    wallBackRight.receiveShadow = true;
    group.add(wallBackRight);
    colliders.push({ mesh: wallBackRight, size: new THREE.Vector3(10, 10, 0.5), position: wallBackRight.position });

    // 2. Back Wall - Left Glass Window Frame and Glass (sliding doors style)
    const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), glassMat);
    glassPane.position.set(-5, 5, -10);
    group.add(glassPane);

    const outerFrameLeft = new THREE.Mesh(new THREE.BoxGeometry(0.3, 10, 0.6), frameMat);
    outerFrameLeft.position.set(-10, 5, -10);
    const outerFrameRight = new THREE.Mesh(new THREE.BoxGeometry(0.3, 10, 0.6), frameMat);
    outerFrameRight.position.set(0, 5, -10);
    const outerFrameTop = new THREE.Mesh(new THREE.BoxGeometry(10.3, 0.3, 0.6), frameMat);
    outerFrameTop.position.set(-5, 10, -10);
    const outerFrameBottom = new THREE.Mesh(new THREE.BoxGeometry(10.3, 0.3, 0.6), frameMat);
    outerFrameBottom.position.set(-5, 0.15, -10);
    const midFrame = new THREE.Mesh(new THREE.BoxGeometry(0.2, 10, 0.5), frameMat);
    midFrame.position.set(-5, 5, -10);

    group.add(outerFrameLeft, outerFrameRight, outerFrameTop, outerFrameBottom, midFrame);
    // Add physical barrier for the window frame area
    colliders.push({ mesh: outerFrameBottom, size: new THREE.Vector3(10.3, 0.3, 0.6), position: outerFrameBottom.position });

    // 3. Right Wall (Solid Orange)
    const wallRight = new THREE.Mesh(new THREE.BoxGeometry(0.5, 10, 20.5), orangeWallMat);
    wallRight.position.set(10, 5, 0);
    wallRight.castShadow = true;
    wallRight.receiveShadow = true;
    group.add(wallRight);
    colliders.push({ mesh: wallRight, size: new THREE.Vector3(0.5, 10, 20.5), position: wallRight.position });

    // 4. Stepped Platform (Oakwood finish, 3 levels)
    // Level 1: Bottom step (widest)
    const step1 = new THREE.Mesh(new THREE.BoxGeometry(8, 0.6, 8), platformMat);
    step1.position.set(6, 0.3, -6);
    step1.castShadow = true;
    step1.receiveShadow = true;
    group.add(step1);
    colliders.push({ mesh: step1, size: new THREE.Vector3(8, 0.6, 8), position: step1.position });

    // Level 2: Middle step
    const step2 = new THREE.Mesh(new THREE.BoxGeometry(6, 0.6, 6), platformMat);
    step2.position.set(7, 0.9, -7);
    step2.castShadow = true;
    step2.receiveShadow = true;
    group.add(step2);
    colliders.push({ mesh: step2, size: new THREE.Vector3(6, 0.6, 6), position: step2.position });

    // Level 3: Top seat
    const step3 = new THREE.Mesh(new THREE.BoxGeometry(4, 0.6, 4), platformMat);
    step3.position.set(8, 1.5, -8);
    step3.castShadow = true;
    step3.receiveShadow = true;
    group.add(step3);
    colliders.push({ mesh: step3, size: new THREE.Vector3(4, 0.6, 4), position: step3.position });

    return { group, colliders };
  }
}

export { Room };
