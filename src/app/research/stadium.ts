type Section = (
  points: number[],
  z: number,
  material: number,
  seed: number,
) => number;

export function memorialStadium(section: Section, indices: number[]) {
  const point = (x: number, y: number) => [
    623 + x * 0.69 + y * 0.724,
    -118 - x * 0.724 + y * 0.69,
  ];
  const quad = (a: number, b: number, c: number, d: number) =>
    indices.push(a, b, c, a, c, d);
  type Level = number | ((angle: number) => number);
  function deck(
    inside: number,
    outside: number,
    low: Level,
    high: Level,
    material: number,
    start = 0,
    end = 2 * Math.PI,
    segments = 144,
  ) {
    const curve = (angle: number, r: number) => {
      const x = Math.cos(angle),
        y = Math.sin(angle);
      return point(
        (r + 28) * Math.sign(x) * Math.abs(x) ** 0.87,
        r * Math.sign(y) * Math.abs(y) ** 0.87,
      );
    };
    const ring = (r: number, level: Level) => {
      let first = 0;
      for (let i = 0; i <= segments; i++) {
        const a = start + ((end - start) * i) / segments;
        const z = typeof level === "number" ? level : level(a);
        const index = section(curve(a, r), z, material, 0);
        if (i === 0) first = index;
      }
      return first;
    };
    const a = ring(inside, low),
      b = ring(outside, high);
    for (let i = 0; i < segments; i++) quad(a + i, a + i + 1, b + i + 1, b + i);
  }
  function box(
    x: number,
    y: number,
    w: number,
    d: number,
    bottom: number,
    top: number,
    material: number,
  ) {
    const plan = [
      ...point(x - w, y - d),
      ...point(x + w, y - d),
      ...point(x + w, y + d),
      ...point(x - w, y + d),
    ];
    const base = section(plan, bottom, material, 0),
      roof = section(plan, top, material, 0);
    for (let i = 0; i < 4; i++)
      quad(base + i, base + ((i + 1) % 4), roof + ((i + 1) % 4), roof + i);
    quad(roof, roof + 1, roof + 2, roof + 3);
  }
  const field = section(
    [
      ...point(-88, -56),
      ...point(88, -56),
      ...point(88, 56),
      ...point(-88, 56),
    ],
    1.2,
    26,
    0,
  );
  quad(field, field + 1, field + 2, field + 3);
  deck(41, 41, 1.2, 4.3, 29);
  deck(41, 65, 4.3, 14, 27);
  deck(65, 68.4, 14, 14, 28);
  deck(68.4, 91, 14, 26.6, 27);
  deck(91, 95.4, 26.6, 26.6, 28);
  deck(95.4, 95.4, 26.6, 0, 29);
  deck(95.4, 96.2, 26.6, 27.7, 28);
  deck(95.2, 96.6, 24.8, 25.2, 28);
  deck(95.2, 96.1, 16.3, 16.6, 28);
  // The hillside rises to the concourse on the east side of the bowl.
  const concourse = (a: number) =>
    0.35 + 22 * Math.max(0, Math.min(1, Math.sin(a) * 1.86 + 0.15));
  deck(95, 104, concourse, concourse, 43);
  deck(104, 124, concourse, -0.1, 21);
  deck(95, 113, 0.34, 0.19, 20, 3.25, Math.PI * 2 - 0.11, 76);
  const axis = 1.5 * Math.PI;
  const suite = (r: number, R: number, z: number, Z: number, m: number) => {
    deck(r, R, z, Z, m, axis - 0.415, axis + 0.415, 36);
  };
  suite(69, 69, 14, 17.2, 30);
  suite(69, 80, 17.2, 17.2, 28);
  suite(79, 79, 17.2, 25.9, 30);
  suite(78, 99, 25.9, 27, 28);
  suite(82, 82, 26.2, 33.4, 30);
  suite(98, 98, 25.9, 33.4, 29);
  suite(77, 101, 33.3, 34.8, 28);
  suite(77, 77, 32.1, 33.5, 29);
  for (let i = -8; i <= 8; i++) {
    const a = axis + i * 0.051;
    deck(81.7, 81.7, 26.2, 33.4, 28, a - 0.003, a + 0.003, 1);
    deck(85, 98, 34.4, 35.2, 33, a - 0.004, a + 0.004, 1);
  }
  for (const side of [-1, 1]) {
    box(side * 117, 0, 1, 12, 26, 34, 30);
    for (const y of [-8, 8]) box(side * 117, y, 0.7, 0.7, 23, 33, 29);
    box(side * 55, 0, 0.21, 0.21, 1.2, 5.1, 31);
    box(side * 55, 0, 0.16, 3, 5, 5.25, 31);
    for (const y of [-2.8, 2.8]) box(side * 55, y, 0.15, 0.15, 5, 11, 31);
  }
}

export function stadiumField() {
  const pitch = document.createElement("canvas");
  pitch.width = 1024;
  pitch.height = 512;
  const ctx = pitch.getContext("2d");
  if (!ctx) throw new Error("Cannot create the turf material");
  ctx.scale(pitch.width / 176, pitch.height / 112);
  ctx.translate(88, 56);
  ctx.fillStyle = "#38563b";
  ctx.fillRect(-88, -56, 176, 112);
  const yard = 0.9144;
  ctx.scale(yard, yard);
  const white = "#e9ebdc";
  ctx.fillStyle = white;
  ctx.fillRect(-60.8, -27.5, 121.6, 55);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let x = -50; x < 50; x += 5) {
    ctx.fillStyle = x % 10 ? "#447448" : "#4b7d4e";
    ctx.fillRect(x, -26.67, 5, 53.34);
    ctx.fillStyle = white;
    ctx.fillRect(x, -26.67, 0.23, 53.34);
    for (let i = 0; i < 5; i++)
      for (const y of [-25, -7, 7, 25])
        ctx.fillRect(x + i, y - 0.43, 0.13, 0.86);
    if (x % 10 === 0 && x > -50 && x !== 0) {
      ctx.font = "bold 2.45px Helvetica";
      ctx.fillText(String(50 - Math.abs(x)), x, 18);
      ctx.fillText(String(50 - Math.abs(x)), x, -18);
    }
  }
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 55, 0);
    ctx.rotate(side * Math.PI * 0.5);
    ctx.fillStyle = "#102e50";
    ctx.fillRect(-26.67, -5, 53.34, 10);
    ctx.fillStyle = "#f4be42";
    ctx.font = "900 7px Helvetica";
    ctx.fillText("CALIFORNIA", 0, 0.4, 49);
    ctx.restore();
  }
  ctx.font = "bold italic 12px Georgia";
  ctx.lineWidth = 1.15;
  ctx.strokeStyle = "#0c2744";
  ctx.strokeText("Cal", 0, 0);
  ctx.fillStyle = "#ffbf27";
  ctx.fillText("Cal", 0, 0);
  return pitch;
}

export const stadiumMaterial = `
vec3 memorial(vec3 p,int kind) {
  vec2 q=mat2(.69,.724,-.724,.69)*(p.xy-vec2(623.,-118.));
  if(kind==26)return texture(turf,.5+q/vec2(176.,-112.)).rgb;
  if(kind==31)return vec3(.89,.616,.137);
  if(kind==28)return vec3(.733,.735,.721)*(.811+.159*noise(q*1.6));
  float angle=atan(q.y,q.x*.78);
  float block=abs(fract(angle*6.3662)-.5);
  if(kind==30) {
    float frame=smoothstep(.42,.48,abs(fract(q.x*.25)-.5));
    return mix(vec3(.038,.106,.14),vec3(.49,.542,.571),frame*.64+.29*smoothstep(29.,34.,p.z));
  }
  if(kind==29) {
    float bay=abs(fract(angle*12.7324)-.5)*8.;
    float arch=length(vec2(bay,max(p.z-12.,0.)));
    float shade=1.-.72*(1.-smoothstep(2.14,2.78,arch));
    shade*=1.-.29*(1.-smoothstep(0.,.71,abs(arch-2.84)));
    float window=max(bay-2.34,abs(p.z-20.7)-2.18);
    shade*=.91-.62*(1.-smoothstep(-.14,.33,window))+.105*smoothstep(3.1,3.6,bay);
    return vec3(.718,.646,.542)*shade;
  }
  float aisle=smoothstep(.409,.493,block);
  float row=.84+.16*cos(p.z*15.)*(1.-smoothstep(.12,.43,fwidth(p.z)));
  vec3 seat=vec3(.672,.635,.559)*row*(.91+.15*noise(q*.8));
  if(q.y<0.&&abs(q.x)<48.)seat=vec3(.128,.204,.292)*row;
  float gate=max((.5-block)*12.-1.53,abs(p.z-15.83)-1.34);
  float passage=1.-smoothstep(-.27,.25,gate);
  float rail=1.-smoothstep(.07,.55,abs(gate-.44));
  return mix(seat,vec3(.844,.832,.789),max(aisle,rail))*(1.-.89*passage);
}
`;
