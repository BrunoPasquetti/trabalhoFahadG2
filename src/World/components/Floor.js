import * as THREE from 'three';

class Floor {
  /**
   * Create a white tile floor with dark grey grout lines for Scene 1
   */
  static createTileFloor(width = 30, height = 30, tileSize = 2.5) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Fill grout color (dark grey)
    ctx.fillStyle = '#2b2c2f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw tiles (white/light grey)
    const count = 4; // 4x4 tiles per texture block
    const size = canvas.width / count;
    const border = 3; // grout thickness

    for (let x = 0; x < count; x++) {
      for (let y = 0; y < count; y++) {
        // Subtle color variation between tiles for realism
        const intensity = 230 + Math.floor(Math.random() * 15);
        ctx.fillStyle = `rgb(${intensity}, ${intensity}, ${intensity})`;
        ctx.fillRect(
          x * size + border, 
          y * size + border, 
          size - border * 2, 
          size - border * 2
        );
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(width / tileSize, height / tileSize);

    const geometry = new THREE.PlaneGeometry(width, height);
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.15, // Sleek semi-reflective tiles
      metalness: 0.05
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    mesh.name = 'floor';
    return mesh;
  }

  /**
   * Create a warm wooden plank floor for Scene 2
   */
  static createWoodFloor(width = 30, height = 30) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Draw wooden planks
    ctx.fillStyle = '#3a2518'; // dark wood background
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const numPlanks = 16;
    const plankHeight = canvas.height / numPlanks;

    for (let i = 0; i < numPlanks; i++) {
      // Wood color variations
      const r = 90 + Math.floor(Math.random() * 25);
      const g = 60 + Math.floor(Math.random() * 15);
      const b = 40 + Math.floor(Math.random() * 12);
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(0, i * plankHeight + 2, canvas.width, plankHeight - 4);

      // Add grain details
      ctx.strokeStyle = 'rgba(25, 10, 5, 0.15)';
      ctx.lineWidth = 1.5;
      for (let gIdx = 0; gIdx < 4; gIdx++) {
        ctx.beginPath();
        const startY = i * plankHeight + Math.random() * plankHeight;
        ctx.moveTo(0, startY);
        ctx.bezierCurveTo(
          canvas.width * 0.25, startY + (Math.random() - 0.5) * 10,
          canvas.width * 0.75, startY + (Math.random() - 0.5) * 10,
          canvas.width, startY
        );
        ctx.stroke();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(4, 4);

    const geometry = new THREE.PlaneGeometry(width, height);
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.35, // Glossy coating
      metalness: 0.05
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    mesh.name = 'floor';
    return mesh;
  }
}

export { Floor };