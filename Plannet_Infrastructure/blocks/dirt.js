export default {
  name: "Dirt",
  defaultColor: 0x92704b,
  createOutlineMaterial: (THREE) => new THREE.LineBasicMaterial({
    color: 0x382718,
    depthWrite: false,
    toneMapped: false,
  }),
};
