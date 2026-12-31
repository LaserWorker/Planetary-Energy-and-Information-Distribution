(function (root, factory) {
  const AssemblyBuilderTool = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = AssemblyBuilderTool;
  } else {
    root.AssemblyBuilderTool = AssemblyBuilderTool;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const SIZE = 3;

  function validateCoordinate(value, name) {
    if (!Number.isInteger(value) || value < 0 || value >= SIZE) {
      throw new RangeError(`${name} must be an integer from 0 to 2`);
    }
  }

  function validateOrigin(origin) {
    if (!origin || !["x", "y", "z"].every((axis) => Number.isFinite(origin[axis]))) {
      throw new TypeError("origin must contain finite x, y, and z coordinates");
    }
  }

  class AssemblyBuilderTool {
    constructor(savedState) {
      this.id = "assembly-builder";
      this.name = "Assembly Builder";
      this.size = SIZE;
      this.maxStack = 1;
      this.droppable = false;
      this.persistent = true;
      this.cells = new Map();

      if (savedState !== undefined) this.load(savedState);
    }

    canDrop() {
      return false;
    }

    drop() {
      return false;
    }

    setCell(x, y, z, blockType) {
      validateCoordinate(x, "x");
      validateCoordinate(y, "y");
      validateCoordinate(z, "z");
      if (typeof blockType !== "string" || blockType.trim() === "") {
        throw new TypeError("blockType must be a non-empty string");
      }

      this.cells.set(`${x},${y},${z}`, { x, y, z, blockType: blockType.trim() });
      return this;
    }

    removeCell(x, y, z) {
      validateCoordinate(x, "x");
      validateCoordinate(y, "y");
      validateCoordinate(z, "z");
      return this.cells.delete(`${x},${y},${z}`);
    }

    getCell(x, y, z) {
      validateCoordinate(x, "x");
      validateCoordinate(y, "y");
      validateCoordinate(z, "z");
      const cell = this.cells.get(`${x},${y},${z}`);
      return cell ? { ...cell } : null;
    }

    clear() {
      this.cells.clear();
      return this;
    }

    listCells() {
      return Array.from(this.cells.values(), (cell) => ({ ...cell }));
    }

    build(origin = { x: 0, y: 0, z: 0 }) {
      validateOrigin(origin);
      return {
        size: SIZE,
        blocks: this.listCells().map(({ x, y, z, blockType }) => ({
          x: origin.x + x - 1,
          y: origin.y + y - 1,
          z: origin.z + z - 1,
          blockType,
        })),
      };
    }

    save() {
      return {
        id: this.id,
        cells: this.listCells(),
      };
    }

    load(savedState) {
      if (!savedState || savedState.id !== this.id || !Array.isArray(savedState.cells)) {
        throw new TypeError("savedState must be an Assembly Builder save object");
      }

      const restored = new Map();
      for (const cell of savedState.cells) {
        if (!cell || typeof cell !== "object") {
          throw new TypeError("each saved cell must be an object");
        }
        validateCoordinate(cell.x, "x");
        validateCoordinate(cell.y, "y");
        validateCoordinate(cell.z, "z");
        if (typeof cell.blockType !== "string" || cell.blockType.trim() === "") {
          throw new TypeError("saved blockType must be a non-empty string");
        }

        const key = `${cell.x},${cell.y},${cell.z}`;
        if (restored.has(key)) throw new TypeError(`duplicate saved cell: ${key}`);
        restored.set(key, {
          x: cell.x,
          y: cell.y,
          z: cell.z,
          blockType: cell.blockType.trim(),
        });
      }

      this.cells = restored;
      return this;
    }
  }

  return AssemblyBuilderTool;
});
