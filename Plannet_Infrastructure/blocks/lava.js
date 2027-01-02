export default {
  name: "Lava",
  defaultColor: 0xe66a24,
  createOutlineMaterial: (THREE) => new THREE.LineBasicMaterial({
    color: 0x51200b,
    depthWrite: false,
    toneMapped: false,
  }),
};
