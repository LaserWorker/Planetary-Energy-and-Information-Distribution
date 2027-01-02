export default {
  name: "Bedrock",
  defaultColor: 0x343944,
  immovable: true,
  unlimited: true,
  createOutlineMaterial: (THREE) => new THREE.LineBasicMaterial({
    color: 0xd8dce5,
    depthWrite: false,
    toneMapped: false,
  }),
};
