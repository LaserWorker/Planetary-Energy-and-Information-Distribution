// Block module for the Velocity block
function launch(game, block, backwards) {
  if (block.inventory < 1) return game.showNotice(`No ${block.name} blocks left.`);
  const { SURFACE_GRAVITY, HALF_WORLD } = game.constants;
  const throwSpeed = Math.sqrt(2 * SURFACE_GRAVITY * HALF_WORLD) / 10;
  const dir = game.camera.getWorldDirection(new THREE.Vector3()).normalize();
  if (backwards) dir.negate();
  game.spawnProjectile(block, dir, throwSpeed);
  game.velocity.addScaledVector(dir, -throwSpeed * 8); // recoil
  if (!block.unlimited) block.inventory -= 1;
  game.updateHotbar();
}

export default {
  name: "Velocity", defaultColor: 0xaa4c2c, projectile: true,
  createOutlineMaterial: (THREE) => new THREE.LineBasicMaterial({
    color: 0xffe0cf,
    depthWrite: false,
    toneMapped: false,
  }),
  // right-click while airborne: eject it behind you, boosting you where you look
  onAirUse: (game, block) => launch(game, block, true),
  // Q: throw it forward
  keys: { KeyQ: (game, block) => launch(game, block, false) },
};
