/** 3D simplex noise by Ian McEwan and Stefan Gustavson (MIT). */
const noise = /* glsl */ `
vec4 permute(vec4 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + 2.0 * C.xxx;
  vec3 x3 = x0 - 1.0 + 3.0 * C.xxx;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0/7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
`

export const vertexShader = /* glsl */ `
uniform float uTime;
uniform float uFrom;
uniform float uTo;
uniform float uMix;
uniform float uIntro;
uniform float uScale;      // pixels per world unit at distance 1
uniform float uPixelRatio;
uniform vec2 uMouse;       // in clip space
uniform float uMouseForce;
uniform float uAspect;
uniform float uMotion;     // 0 when the visitor asks for reduced motion
uniform float uSpinA;      // extra turn for each form, from scrolling through its section
uniform float uSpinB;
uniform float uReach;     // how far the About graph's long links have been drawn out, 0 to 1

attribute vec4 aRandom;
attribute vec4 aTemple;
attribute vec4 aGlobe;
attribute vec3 aRidge;
attribute vec3 aPainting;
attribute vec3 aPaintingColor;
attribute vec3 aLattice;
attribute vec4 aNet;
attribute vec4 aNetColor;

varying vec3 vColor;
varying float vAlpha;

const vec3 BONE = vec3(0.9, 0.89, 0.86);
// golden ochre for the lab; each field its own colour, as on the page
const vec3 LAB = vec3(0.91, 0.72, 0.29);
const vec3 HISTORY = vec3(0.45, 0.68, 0.9);
const vec3 ECONOMICS = vec3(0.61, 0.8, 0.42);
const vec3 ART = vec3(0.93, 0.55, 0.52);
const vec3 LIGHT = vec3(0.92, 0.91, 0.88);
const vec3 COOL = vec3(0.45, 0.45, 0.43);
const vec3 INK = vec3(0.92, 0.91, 0.88);

${noise}

mat3 rotY(float a){ float c = cos(a), s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 rotX(float a){ float c = cos(a), s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
mat3 rotZ(float a){ float c = cos(a), s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }

vec3 accentOf(float id) {
  if (id > 1.5 && id < 2.5) return HISTORY;
  if (id > 2.5 && id < 3.5) return ECONOMICS;
  if (id > 3.5 && id < 4.5) return ART;
  return LAB;
}

// One form: where this point sits, its color, size and strength.
void form(float id, float spin, out vec3 p, out vec3 c, out float size, out float alpha) {
  float t = uTime * uMotion;
  vec3 ACCENT = accentOf(id);
  if (id < 0.5) {
    // temple
    p = rotY(-0.55 + sin(t * 0.12) * 0.45 + spin * 0.8) * aTemple.xyz;
    p = rotX(0.12) * p;
    float shade = aTemple.w;
    float rim = smoothstep(0.75, 1.15, shade);
    c = mix(BONE * (0.3 + 0.7 * shade), LIGHT, rim * 0.35);
    c = mix(c, ACCENT, step(0.86, aRandom.x) * 0.9);
    size = 0.9 + aRandom.y * 0.6;
    alpha = 0.55 + 0.45 * shade;
  } else if (id < 1.5) {
    // network: one graph turning slowly, its long links drawn out as the page scrolls
    float kind = floor(aNet.w + 0.0005);
    float along = fract(aNet.w) / 0.99;
    float order = aNetColor.w;
    vec3 node = rotX(0.3) * rotY(0.4 + t * 0.03 + spin * 0.6) * aNet.xyz;
    p = node;
    c = aNetColor.rgb;
    float grow = clamp((uReach - order * 0.62) / 0.3, 0.0, 1.0);
    grow = grow * grow * (3.0 - 2.0 * grow);
    float head = fract(t * 0.16 + order * 1.37);
    if (kind < 1.5) {
      // a node; the hubs larger
      bool core = along < 0.25;
      size = (core ? 1.5 : 0.6) * (kind > 0.5 ? 1.7 : 1.0) + aRandom.y * 0.4;
      alpha = core ? 0.9 : 0.3;
    } else if (kind < 2.5) {
      // an edge, with now and then a message running along it
      float run = fract(t * (0.12 + order * 0.3) + order * 13.0);
      float lit = step(0.84, order) * exp(-pow((along - run) / 0.05, 2.0)) * sin(run * 3.14159);
      size = 0.55 + lit * 0.9;
      alpha = 0.17 + lit * 0.7;
    } else if (kind < 3.5) {
      // the rings round it
      size = 0.55;
      alpha = 0.16;
    } else if (kind < 4.5) {
      // a long link, drawn as far as it has grown, with a spark travelling it
      float shown = 1.0 - smoothstep(grow - 0.03, grow, along);
      float spark = step(head, grow) * exp(-pow((along - head) / 0.01, 2.0)) * sin(head * 3.14159);
      size = 0.6 + spark * 1.3;
      alpha = 0.45 * shown + spark;
    } else {
      // the ends of a long link: the node lit, with a thin ring round it
      if (along < 0.2) {
        size = 2.4;
        alpha = 0.9 * grow;
      } else {
        float a = along * 6.2831;
        p = node + vec3(cos(a), sin(a), 0.0) * 0.07;
        c = INK;
        size = 0.5;
        alpha = 0.7 * grow;
      }
    }
  } else if (id < 2.5) {
    // globe: Europe toward the viewer, swaying
    float turn = 0.08 + sin(t * 0.09) * 0.45 + spin * 0.55;
    p = rotX(0.62) * rotY(turn) * aGlobe.xyz;
    float kind = aGlobe.w;
    float facing = clamp(p.z / 1.72 * 0.5 + 0.5, 0.0, 1.0);
    if (kind < 0.5) { c = COOL * 0.55; size = 0.7; alpha = 0.35; }
    else if (kind < 1.5) { c = BONE * 0.55; size = 0.95; alpha = 0.6; }
    else if (kind < 2.5) {
      float pulse = 0.75 + 0.25 * sin(t * 2.2 + aRandom.x * 6.2831);
      // places crowd together and add up; a deeper, more saturated tint keeps the crowds the field's colour, not white
      c = ACCENT * ACCENT * (0.85 + aRandom.y * 0.25); size = 1.5 + aRandom.z * 1.2; alpha = pulse * 0.55;
    } else { c = mix(COOL, ACCENT, aRandom.x * 0.4) * 0.6; size = 0.6; alpha = 0.18; }
    alpha *= 0.25 + 0.75 * facing;
  } else if (id < 3.5) {
    // ridges: each line a profile of rising and falling ground
    float x = aRidge.x;
    float line = aRidge.y;
    float env = exp(-x * x * 0.16);
    float n1 = snoise(vec3(x * 0.55, line * 5.0, t * 0.08));
    float n2 = snoise(vec3(x * 1.6, line * 11.0 + 9.0, t * 0.12));
    float hgt = (max(n1, -0.2) * 0.75 + n2 * 0.18) * env * 1.05 + env * 0.18;
    p = vec3(x, hgt, aRidge.z);
    p = rotY(spin * 0.25) * rotX(0.42) * p;
    float lift = clamp(hgt / 0.9, 0.0, 1.0);
    c = mix(COOL * 0.5, BONE, smoothstep(0.05, 0.4, lift));
    c = mix(c, ACCENT * 1.15, smoothstep(0.35, 0.85, lift));
    size = 0.75 + lift * 0.6;
    alpha = 0.35 + 0.65 * smoothstep(-0.05, 0.5, lift) * (0.45 + 0.55 * line);
  } else if (id < 4.5) {
    // painting, breathing a little
    p = aPainting;
    p.z += snoise(vec3(p.xy * 0.9, t * 0.15)) * 0.06;
    p = rotY(-0.22 + sin(t * 0.1) * 0.08 + spin * 0.3) * p;
    c = pow(aPaintingColor, vec3(0.85)) * 1.45;
    size = 1.15 + aRandom.y * 0.35;
    alpha = 0.95;
  } else {
    // lattice, with a check sweeping down through it
    p = rotY(t * 0.1 + 0.6 + spin) * rotX(0.5) * aLattice;
    float scan = sin(t * 0.55) * 1.35;
    float lit = exp(-pow((aLattice.y - scan) / 0.12, 2.0));
    float checked = step(0.992, aRandom.x);
    c = mix(BONE * 0.8, ACCENT * 1.35, max(lit, checked));
    size = 0.7 + lit * 0.9 + checked * 1.2;
    alpha = 0.32 + lit * 0.68 + checked * 0.5;
  }
}

void main() {
  vec3 pA; vec3 cA; float sA; float aA;
  form(uFrom, uSpinA, pA, cA, sA, aA);
  vec3 p = pA;
  vec3 color = cA;
  float size = sA;
  float alpha = aA;

  // points leave at slightly different moments, so the change flows
  float k = 0.0;
  if (uMix > 0.0) {
    vec3 pB; vec3 cB; float sB; float aB;
    form(uTo, uSpinB, pB, cB, sB, aB);
    k = clamp((uMix - aRandom.w * 0.4) / 0.6, 0.0, 1.0);
    k = k * k * (3.0 - 2.0 * k);
    p = mix(pA, pB, k);
    color = mix(cA, cB, k);
    size = mix(sA, sB, k);
    alpha = mix(aA, aB, k);
  }

  vec3 ACCENT = mix(accentOf(uFrom), accentOf(uTo), k);

  // between forms they swirl
  float swirl = sin(k * 3.14159) * uMotion;
  if (swirl > 0.001) {
    vec3 q = p * 0.45 + uTime * 0.05;
    p += vec3(snoise(q), snoise(q + 17.3), snoise(q + 41.9)) * swirl * 0.9;
    color = mix(color, ACCENT, swirl * 0.25 * step(0.6, aRandom.z));
  }

  // on arrival they fall in from far away
  vec3 dir = normalize(aRandom.xyz - 0.5 + 0.0001);
  vec3 far = dir * (5.0 + aRandom.w * 9.0);
  float intro = clamp((uIntro - aRandom.w * 0.35) / 0.65, 0.0, 1.0);
  intro = 1.0 - pow(1.0 - intro, 3.0);
  p = mix(far, p, intro);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);

  // the pointer pushes them aside
  vec4 clip = projectionMatrix * mv;
  vec2 ndc = clip.xy / clip.w;
  vec2 d = (ndc - uMouse) * vec2(uAspect, 1.0);
  float dist = length(d);
  float push = smoothstep(0.32, 0.0, dist) * uMouseForce;
  mv.xy += normalize(d + 0.0001) * push * 0.42 * (0.6 + aRandom.z * 0.8);
  mv.z += push * 0.5;
  color += ACCENT * push * 0.35;

  gl_Position = projectionMatrix * mv;
  gl_PointSize = size * 0.026 * uScale * uPixelRatio / -mv.z;

  // nearer is brighter
  float depth = clamp((mv.z + 11.0) / 4.0, 0.2, 1.0);
  vColor = color;
  vAlpha = alpha * depth * mix(0.4, 1.0, intro);
}
`

export const fragmentShader = /* glsl */ `
uniform float uOpacity;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float a = smoothstep(0.5, 0.0, d);
  a *= a;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
}
`

/** Fine dust in front of and behind everything, for depth. */
export const dustVertex = /* glsl */ `
uniform float uTime;
uniform float uScroll;
uniform float uScale;
uniform float uPixelRatio;
attribute vec4 aRandom;
varying float vAlpha;
void main() {
  vec3 p = position;
  p.y = mod(p.y + uScroll * (0.4 + aRandom.x * 1.4) + uTime * 0.02 * aRandom.y + 6.0, 12.0) - 6.0;
  p.x += sin(uTime * 0.1 + aRandom.z * 6.28) * 0.15;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (0.6 + aRandom.w * 1.6) * 0.03 * uScale * uPixelRatio / -mv.z;
  vAlpha = (0.15 + aRandom.y * 0.35) * (0.6 + 0.4 * sin(uTime * (0.5 + aRandom.z) + aRandom.x * 20.0));
}
`

export const dustFragment = /* glsl */ `
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(vec3(0.92, 0.91, 0.88), a * a * vAlpha);
}
`
