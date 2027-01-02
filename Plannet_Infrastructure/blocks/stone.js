export default {
  name: "Stone",
  defaultColor: 0x78818c,
  createOutlineMaterial: (THREE) => new THREE.LineBasicMaterial({
    color: 0x252a31,
    depthWrite: false,
    toneMapped: false,
  }),
};
