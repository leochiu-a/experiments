import { Color, Group, Vector3 } from "three";

export const World = class {
  constructor({ id: e, index: t, origin: n = [0, 0, 0], yaw: r = 0 }) {
    this.id = e;
    this.index = t;
    this.group = new Group();
    this.group.name = e;
    this.group.position.set(...n);
    this.group.rotation.y = r;
    this.group.updateMatrixWorld(true);
    this.origin = this.group.position.clone();
    this.lights = [];
    this.key = null;
    this.glow = null;
    this.thread = [];
    this.slots = {};
    this.updaters = [];
    this.visible = true;
  }
  w(e, t, n) {
    return (Array.isArray(e) && ([e, t, n] = e), new Vector3(e, t, n).applyMatrix4(this.group.matrixWorld));
  }
  dir(e, t, n) {
    return new Vector3(e, t, n).transformDirection(this.group.matrixWorld);
  }
  addLight(e, t, n, r = 50, i = {}) {
    this.lights.push({
      pos: this.w(e),
      color: new Color(t),
      intensity: n,
      distance: r,
      ...i,
    });
  }
  setKey(e, t, n, r, i = 14, a = 200, o = 0.7) {
    let s = this.w(e),
      c = this.dir(...t).normalize();
    this.key = {
      target: s,
      pos: s.clone().addScaledVector(c, 80),
      color: new Color(n),
      intensity: r,
      box: i,
      far: a,
      shade: o,
    };
  }
  setGlow(e, t, n, r) {
    this.glow = {
      pos: this.w(e),
      color: new Color(t).multiplyScalar(n),
      pulse: r,
    };
  }
  slot(e, t, { rotY: n = 0, scale: r = 1, height: i = 1.75 } = {}) {
    let a = new Group();
    return (
      (a.name = `slot:${e}`),
      a.position.set(...t),
      (a.rotation.y = n),
      a.scale.setScalar(r),
      (a.userData.height = i),
      this.group.add(a),
      (this.slots[e] = a),
      a
    );
  }
  onUpdate(e) {
    this.updaters.push(e);
  }
  update(e) {
    for (let t of this.updaters) t(e);
  }
};
