import * as THREE from 'three';

class Lamp {
  constructor(position = new THREE.Vector3(4, 0, -4)) {
    this.group = new THREE.Group();
    this.group.position.copy(position);
    this.group.name = 'custom-lamp';

    // Materials
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x111111, // Matte black metal
      roughness: 0.6,
      metalness: 0.8
    });

    const poleMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37, // Metallic gold/brass
      roughness: 0.3,
      metalness: 0.9
    });

    const shadeOuterMat = new THREE.MeshStandardMaterial({
      color: 0x111111, // Matte black outer shade
      roughness: 0.5,
      metalness: 0.8
    });

    const shadeInnerMat = new THREE.MeshStandardMaterial({
      color: 0xffaa44, // Warm gold interior reflection
      roughness: 0.2,
      metalness: 0.7
    });

    const bulbMat = new THREE.MeshBasicMaterial({
      color: 0xfff0dd // Bright warm white glow
    });

    // 1. Lamp Base
    const baseGeo = new THREE.CylinderGeometry(0.8, 0.8, 0.08, 32);
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = 0.04;
    base.castShadow = true;
    base.receiveShadow = true;
    this.group.add(base);

    // 2. Vertical Stem
    const stemGeo = new THREE.CylinderGeometry(0.04, 0.04, 3.5, 16);
    const stem = new THREE.Mesh(stemGeo, poleMat);
    stem.position.set(0, 1.75, 0);
    stem.castShadow = true;
    this.group.add(stem);

    // 3. Angled Arc Arm (3 segments to simulate a smooth arc bending forward)
    // Segment 1 (rising forward)
    const arm1Geo = new THREE.CylinderGeometry(0.03, 0.03, 1.2, 16);
    const arm1 = new THREE.Mesh(arm1Geo, poleMat);
    arm1.position.set(-0.3, 3.8, 0.3);
    arm1.rotation.z = Math.PI / 6; // tilt left
    arm1.rotation.x = -Math.PI / 12; // tilt forward
    arm1.castShadow = true;
    this.group.add(arm1);

    // Segment 2 (extending further forward)
    const arm2Geo = new THREE.CylinderGeometry(0.03, 0.03, 1.2, 16);
    const arm2 = new THREE.Mesh(arm2Geo, poleMat);
    arm2.position.set(-1.0, 4.2, 0.8);
    arm2.rotation.z = Math.PI / 3;
    arm2.rotation.x = -Math.PI / 6;
    arm2.castShadow = true;
    this.group.add(arm2);

    // 4. Lamp Shade (Cone pointing down)
    const shadeGeo = new THREE.ConeGeometry(0.5, 0.6, 32, 1, true); // open-ended cone
    const shadeOuter = new THREE.Mesh(shadeGeo, shadeOuterMat);
    const shadeInner = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.58, 32, 1, true), shadeInnerMat);
    shadeInner.rotation.x = Math.PI; // point downwards
    shadeOuter.rotation.x = Math.PI;

    // Position shade at the end of the arc
    this.shadePos = new THREE.Vector3(-1.7, 4.1, 1.2);
    
    const shadeGroup = new THREE.Group();
    shadeGroup.position.copy(this.shadePos);
    shadeGroup.add(shadeOuter);
    shadeGroup.add(shadeInner);
    this.group.add(shadeGroup);

    // 5. Glowing Light Bulb
    const bulbGeo = new THREE.SphereGeometry(0.12, 16, 16);
    this.bulb = new THREE.Mesh(bulbGeo, bulbMat);
    this.bulb.position.set(0, -0.1, 0); // slightly inside shade
    shadeGroup.add(this.bulb);

    // 6. Spotlight for directional throw
    this.spotLight = new THREE.SpotLight(0xffe4b5, 2.5, 15, Math.PI / 4, 0.5, 1);
    this.spotLight.position.set(0, -0.15, 0); // Position at shade output
    
    // Spotlight Target (pointing slightly down and centered in the room)
    this.lightTarget = new THREE.Object3D();
    // In relative space of the lamp, let's target the floor near the center of the sofa
    this.lightTarget.position.set(-3, -4.1, 2);
    shadeGroup.add(this.lightTarget);
    
    this.spotLight.target = this.lightTarget;
    
    // Enable shadows for the Spotlight
    this.spotLight.castShadow = true;
    this.spotLight.shadow.mapSize.width = 1024;
    this.spotLight.shadow.mapSize.height = 1024;
    this.spotLight.shadow.camera.near = 0.5;
    this.spotLight.shadow.camera.far = 15;
    this.spotLight.shadow.bias = -0.001;

    shadeGroup.add(this.spotLight);

    // 7. Small pointlight for a soft local ambient glow around the shade
    this.pointLight = new THREE.PointLight(0xffe4b5, 0.5, 4);
    this.pointLight.position.set(0, -0.2, 0);
    shadeGroup.add(this.pointLight);
  }

  /**
   * Turn the lamp ON or OFF
   * @param {boolean} visible 
   */
  setPower(visible) {
    this.spotLight.visible = visible;
    this.pointLight.visible = visible;
    
    if (visible) {
      this.bulb.material.color.setHex(0xfff0dd);
    } else {
      this.bulb.material.color.setHex(0x555555); // bulb turned off
    }
  }

  /**
   * Adjust the spotlight intensity
   * @param {number} intensity 
   */
  setIntensity(intensity) {
    this.spotLight.intensity = intensity;
    this.pointLight.intensity = intensity * 0.2; // scale pointlight accordingly
  }

  /**
   * Set the color of the lamp light
   * @param {string|number} color 
   */
  setColor(color) {
    const c = new THREE.Color(color);
    this.spotLight.color.copy(c);
    this.pointLight.color.copy(c);
    this.bulb.material.color.copy(c);
  }
}

export { Lamp };
