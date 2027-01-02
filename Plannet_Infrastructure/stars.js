// World module: a distant, fixed star field.
export default function setup(game) {
  const STAR_DISTANCE = 60000;
  const STAR_COUNT = 1800;

  game.camera.far = Math.max(game.camera.far, STAR_DISTANCE * 1.25);
  game.camera.updateProjectionMatrix();

  let seed = 0x51a7;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const positions = new Float32Array(STAR_COUNT * 3);
  const colors = new Float32Array(STAR_COUNT * 3);
  const starColors = [
    new THREE.Color(0xffffff),
    new THREE.Color(0xc9ddff),
    new THREE.Color(0xffe1bd),
  ];

  for (let i = 0; i < STAR_COUNT; i += 1) {
    const y = random() * 2 - 1;
    const angle = random() * Math.PI * 2;
    const horizontal = Math.sqrt(1 - y * y);
    positions[i * 3] = horizontal * Math.cos(angle) * STAR_DISTANCE;
    positions[i * 3 + 1] = y * STAR_DISTANCE;
    positions[i * 3 + 2] = horizontal * Math.sin(angle) * STAR_DISTANCE;

    const color = starColors[Math.floor(random() * starColors.length)];
    const brightness = 0.55 + random() * 0.45;
    colors[i * 3] = color.r * brightness;
    colors[i * 3 + 1] = color.g * brightness;
    colors[i * 3 + 2] = color.b * brightness;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 2,
    sizeAttenuation: false,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const stars = new THREE.Points(geometry, material);
  stars.name = "Distant star field";
  game.scene.add(stars);

  const followCamera = () => stars.position.copy(game.camera.position);
  followCamera();
  game.on("afterUpdate", followCamera);
}
