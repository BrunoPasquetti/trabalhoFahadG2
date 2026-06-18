import RAPIER from '@dimforge/rapier3d-compat';

class Physics {
  constructor() {
    // Create physics world with standard gravity pointing downwards
    const gravity = { x: 0.0, y: -9.81, z: 0.0 };
    this.world = new RAPIER.World(gravity);
    
    // Map to keep track of { mesh, body, type }
    this.objects = [];
  }

  /**
   * Advance the physics simulation by dt seconds
   * @param {number} dt delta time in seconds
   */
  step(dt) {
    // Clamp delta time to avoid physics tunneling/instability on lag spikes
    const timestep = Math.min(dt, 0.1);
    this.world.timestep = timestep;
    
    // Step the world forward
    this.world.step();

    // Sync positions and rotations from Rapier bodies back to Three.js meshes
    for (let i = 0; i < this.objects.length; i++) {
      const obj = this.objects[i];
      if (obj.type === 'static') continue; // Static bodies don't move from physics

      const translation = obj.body.translation();
      const rotation = obj.body.rotation();

      obj.mesh.position.set(translation.x, translation.y, translation.z);
      obj.mesh.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
    }
  }

  /**
   * Register a static cuboid (e.g. floors, walls, platform)
   */
  addStaticBox(mesh, size, position, rotation = null) {
    const bodyDesc = RAPIER.RigidBodyDesc.fixed()
      .setTranslation(position.x, position.y, position.z);
    
    if (rotation) {
      bodyDesc.setRotation(rotation);
    }
    
    const body = this.world.createRigidBody(bodyDesc);
    const colliderDesc = RAPIER.ColliderDesc.cuboid(size.x / 2, size.y / 2, size.z / 2)
      .setRestitution(0.4)
      .setFriction(0.6);
      
    this.world.createCollider(colliderDesc, body);
    
    const obj = { mesh, body, type: 'static' };
    this.objects.push(obj);
    return body;
  }

  /**
   * Register a kinematic box (e.g. curtain/roller-blind animated via code)
   */
  addKinematicBox(mesh, size, position) {
    const bodyDesc = RAPIER.RigidBodyDesc.kinematicPositionBased()
      .setTranslation(position.x, position.y, position.z);
      
    const body = this.world.createRigidBody(bodyDesc);
    const colliderDesc = RAPIER.ColliderDesc.cuboid(size.x / 2, size.y / 2, size.z / 2)
      .setRestitution(0.2)
      .setFriction(0.5);
      
    this.world.createCollider(colliderDesc, body);
    
    const obj = { mesh, body, type: 'kinematic' };
    this.objects.push(obj);
    return body;
  }

  /**
   * Spawn a dynamic physical sphere
   */
  addDynamicSphere(mesh, radius, position, initialVelocity = null) {
    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(position.x, position.y, position.z);
      
    const body = this.world.createRigidBody(bodyDesc);
    const colliderDesc = RAPIER.ColliderDesc.ball(radius)
      .setRestitution(0.6)
      .setFriction(0.3)
      .setDensity(1.5);
      
    this.world.createCollider(colliderDesc, body);
    
    if (initialVelocity) {
      body.setLinvel(initialVelocity, true);
    }
    
    const obj = { mesh, body, type: 'dynamic' };
    this.objects.push(obj);
    return body;
  }

  /**
   * Spawn a dynamic physical box
   */
  addDynamicBox(mesh, size, position, initialVelocity = null) {
    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(position.x, position.y, position.z);
      
    const body = this.world.createRigidBody(bodyDesc);
    const colliderDesc = RAPIER.ColliderDesc.cuboid(size.x / 2, size.y / 2, size.z / 2)
      .setRestitution(0.4)
      .setFriction(0.5)
      .setDensity(1.2);
      
    this.world.createCollider(colliderDesc, body);
    
    if (initialVelocity) {
      body.setLinvel(initialVelocity, true);
    }
    
    const obj = { mesh, body, type: 'dynamic' };
    this.objects.push(obj);
    return body;
  }

  /**
   * Remove a single body and its associated mesh from the physics tracking
   */
  removeObject(mesh) {
    const index = this.objects.findIndex(o => o.mesh === mesh);
    if (index !== -1) {
      const obj = this.objects[index];
      this.world.removeRigidBody(obj.body);
      this.objects.splice(index, 1);
    }
  }

  /**
   * Clean up the entire physics world
   */
  clear() {
    // Remove all rigid bodies
    for (const obj of this.objects) {
      this.world.removeRigidBody(obj.body);
    }
    this.objects = [];
    
    // Re-create the world to ensure clean state
    const gravity = { x: 0.0, y: -9.81, z: 0.0 };
    this.world = new RAPIER.World(gravity);
  }
}

export { Physics };
