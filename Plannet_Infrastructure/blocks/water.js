export default {
  name: "Water",
  defaultColor: 0x28aabd,
  createOutlineMaterial: (THREE) => new THREE.LineBasicMaterial({
    color: 0x07343b,
    depthWrite: false,
    toneMapped: false,
  }),
};
