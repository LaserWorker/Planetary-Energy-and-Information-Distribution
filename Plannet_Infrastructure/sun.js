// World module: the Sun
export default function setup(game) {
  const SUN_HALF = 1800, SUN_DISTANCE = 20000, ORBIT_TILT = -0.4;
  const SUN_GM = 274 * SUN_HALF ** 2;
  const YEAR_RATE = Math.sqrt(SUN_GM / SUN_DISTANCE ** 3);
  const orbitA = new THREE.Vector3(1, 0, 0);
  const orbitB = new THREE.Vector3(0, Math.sin(ORBIT_TILT), Math.cos(ORBIT_TILT));
  const orbitNormal = orbitA.clone().cross(orbitB).normalize();
  const sunPosition = new THREE.Vector3();
  const sunVelocity = new THREE.Vector3();
  let yearAngle = -Math.PI / 2;

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 48;
  const paint = canvas.getContext("2d");
  for (let x = 0; x < 48; x += 1) {
    for (let y = 0; y < 48; y += 1) {
      paint.fillStyle = ["#ffd23f", "#ffb627", "#ff9a1f", "#ffe577"][Math.floor(Math.random() * 4)];
      paint.fillRect(x, y, 1, 1);
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.NearestFilter;
  const cube = (size, options) => new THREE.Mesh(
    new THREE.BoxGeometry(size, size, size), new THREE.MeshBasicMaterial(options));
  const sun = cube(SUN_HALF * 2, { map, toneMapped: false });
  sun.add(cube(SUN_HALF * 2.3, { color: 0xff9a1f, transparent: true, opacity: 0.16, side: THREE.BackSide, depthWrite: false }));
  game.scene.add(sun);
  game.camera.near = 0.3;
  game.camera.far = 80000;
  game.camera.updateProjectionMatrix();

  function updateSun(delta) {
    yearAngle += YEAR_RATE * delta;
    const c = Math.cos(yearAngle), s = Math.sin(yearAngle);
    sunPosition.copy(orbitA).multiplyScalar(c).addScaledVector(orbitB, s).multiplyScalar(SUN_DISTANCE);
    sunVelocity.copy(orbitA).multiplyScalar(-s).addScaledVector(orbitB, c).multiplyScalar(SUN_DISTANCE * YEAR_RATE);
    sun.position.copy(sunPosition);
  }
  game.on("beforeUpdate", updateSun);

  game.addForce((position) => {
    const toSun = sunPosition.clone().sub(position);
    const distance = Math.max(toSun.length(), SUN_HALF);
    const onObject = toSun.normalize().multiplyScalar(SUN_GM / distance ** 2);
    return onObject.addScaledVector(sunPosition.clone().normalize(), -SUN_GM / SUN_DISTANCE ** 2);
  });

  game.on("gravity", () => {
    const { playerPosition, worldUp, moveFrame } = game;
    const nearSun = 1 - THREE.MathUtils.smoothstep(playerPosition.distanceTo(sunPosition), 4500, 8000);
    if (nearSun <= 0) return;
    const previousUp = worldUp.clone();
    const away = playerPosition.clone().sub(sunPosition).normalize();
    const turn = new THREE.Quaternion().setFromUnitVectors(worldUp, away);
    worldUp.applyQuaternion(new THREE.Quaternion().slerp(turn, nearSun)).normalize();
    moveFrame.premultiply(new THREE.Quaternion().setFromUnitVectors(previousUp, worldUp)).normalize();
  });

  game.on("afterUpdate", () => {
    const o = game.playerPosition.clone().sub(sunPosition);
    if (Math.max(Math.abs(o.x), Math.abs(o.y), Math.abs(o.z)) < SUN_HALF + 2) {
      game.respawn();
      game.showNotice("You burned up in the Sun.");
    }
  });

  document.querySelector("#readout").insertAdjacentHTML("beforeend",
    '<div class="readout-line"><span>Sun distance</span><strong id="sun-distance"></strong></div>' +
    '<div class="readout-line"><span>Speed around Sun</span><strong id="sun-speed"></strong></div>');
  game.on("readout", () => {
    const distance = game.playerPosition.distanceTo(sunPosition);
    if (distance < 6000) document.querySelector("#gravity-value").textContent = "Sun";
    document.querySelector("#sun-distance").textContent = `${distance.toFixed(0)} blocks`;
    document.querySelector("#sun-speed").textContent =
      `${game.velocity.clone().sub(sunVelocity).length().toFixed(0)} blocks/s`;
  });

  game.onKey("KeyK", () => {
    const radius = 6000;
    const out = sunPosition.clone().negate().normalize();
    const along = orbitNormal.clone().cross(out).normalize();
    game.playerPosition.copy(sunPosition).addScaledVector(out, radius);
    game.velocity.copy(along).multiplyScalar(Math.sqrt(SUN_GM / radius)).add(sunVelocity);
    game.enterOrbit(out);
    game.showNotice("Orbiting the Sun.");
  });

  updateSun(0);
}
