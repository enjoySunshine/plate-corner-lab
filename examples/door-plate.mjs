function el(name) {
  const node = {
    nodeType: 1,
    nodeName: name,
    tagName: name,
    attrs: {},
    children: [],
    style: {},
    parentNode: null,
    appendChild(c) {
      c.parentNode = this;
      this.children.push(c);
      return c;
    },
    setAttribute(k, v) {
      this.attrs[k] = String(v);
    },
    setAttributeNS(_n, k, v) {
      this.attrs[k] = String(v);
    },
    removeAttribute(k) {
      delete this.attrs[k];
    },
    getAttribute(k) {
      return this.attrs[k];
    },
    querySelector() {
      return null;
    },
    get childNodes() {
      return this.children;
    },
    get lastChild() {
      return this.children[this.children.length - 1] || null;
    },
    removeChild(c) {
      const i = this.children.indexOf(c);
      if (i >= 0) this.children.splice(i, 1);
      return c;
    },
    getContext() {
      return {
        measureText() {
          return {
            width: 0,
            actualBoundingBoxAscent: 0,
            actualBoundingBoxDescent: 0,
          };
        },
      };
    },
  };
  return node;
}

globalThis.document = {
  createElementNS: (_n, n) => el(n),
  createElement: (n) => el(n),
  body: el('body'),
};
globalThis.window = globalThis;

const Two = (await import('../src/two.js')).default;

function fix(v) {
  return Math.floor(v * 1000000) / 1000000;
}

function vtx(shape) {
  return shape.vertices
    .map((v) => {
      const x = fix(v.x);
      const y = fix(v.y);
      const lx = fix(v.controls.left.x);
      const ly = fix(v.controls.left.y);
      const rx = fix(v.controls.right.x);
      const ry = fix(v.controls.right.y);
      let s = `${v.command} ${x} ${y}`;
      if (lx || ly) s += ` L ${lx} ${ly}`;
      if (rx || ry) s += ` R ${rx} ${ry}`;
      return s;
    })
    .join(' | ');
}

const two = new Two({ type: Two.Types.svg, width: 640, height: 480 });
const plain = two.makeRoundedRectangle(10, 6, 120, 48, 8);
const badge = two.makeRoundedRectangle(10, 6, 120, 48, 8);
badge.cornerRadii = [2, 12, 6, 4];
badge.width = 120;
const chip = two.makeRoundedRectangle(0, 0, 80, 40, 8);
chip.cornerRadii = [0, 8, 8, 8];
chip.width = 80;
const group = two.makeGroup();
group.translation.set(4, 0);
group.scale = new Two.Vector(2, 1);
const hung = two.makeRoundedRectangle(0, 0, 100, 40, 4);
hung.cornerRadii = [4, 4, 10, 4];
hung.width = 100;
group.add(hung);

const plates = [
  ['plain', plain, null],
  ['badge', badge, null],
  ['chip', chip, null],
  ['hung', hung, group],
];

const snapped = plates.map(([name, shape, parent]) => {
  shape._update();
  return [name, shape, parent, vtx(shape)];
});

two.update();

for (const [name, shape, parent, vertices] of snapped) {
  const elem = shape._renderer.elem;
  const parentTransform = parent
    ? parent._renderer.elem.getAttribute('transform') || ''
    : '';
  console.log(
    [
      name,
      vertices,
      elem.getAttribute('d') || '',
      elem.getAttribute('transform') || '',
      parentTransform,
    ].join('\t')
  );
}
