"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[950],{6569:(e,t,r)=>{r.r(t),r.d(t,{default:()=>T});var i=r(243),o=r(531);let a={none:"pointer-events-none absolute left-0 top-0 h-0 w-0 rounded-full will-change-transform",drag:"absolute left-0 top-0 h-0 w-0 cursor-grab touch-none rounded-full will-change-transform group-data-[grabbing]:cursor-grabbing",button:"absolute left-0 top-0 h-0 w-0 cursor-pointer rounded-full will-change-transform"},n=["lens","blob","cube","pill","torus","prism","diamond"],c={lens:1.02,blob:1.08,cube:1.32,pill:1.02,torus:1,prism:1.18,diamond:1.05},l={lens:[0,0,0],blob:[.2,0,0],cube:[-.48,.62,0],pill:[0,0,0],torus:[-.5,.18,0],prism:[-.3,.45,0],diamond:[-.35,.5,0]},s={lens:[0,0],blob:[1,0],cube:[1,0],pill:[0,0],torus:[0,1],prism:[1,0],diamond:[1,0]},u=/\.(mp4|webm|ogv|ogg|mov|m4v)(\?|#|$)/i,d=`#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`,f=`#version 300 es
precision highp float;
uniform vec2 uView;
uniform float uRatio;
uniform sampler2D uMedia;
uniform vec4 uMediaRect;
uniform float uMediaOn;
uniform sampler2D uText;
uniform float uTextOn;
uniform vec4 uBackground;
out vec4 fragColor;

void main() {
  vec2 w = gl_FragCoord.xy / uRatio;
  vec2 uv = vec2(w.x, uView.y - w.y) / uView;
  vec4 color = uBackground;
  if (uMediaOn > 0.5) {
    vec2 m = (uv - uMediaRect.xy) / uMediaRect.zw;
    if (m.x >= 0.0 && m.y >= 0.0 && m.x <= 1.0 && m.y <= 1.0) {
      vec4 media = texture(uMedia, m);
      color = media + color * (1.0 - media.a);
    }
  }
  if (uTextOn > 0.5) {
    vec4 text = texture(uText, uv);
    color = text + color * (1.0 - text.a);
  }
  fragColor = color;
}`,m={lens:`{
    float a = length(p - vec3(0.0, 0.0, -1.85)) - 2.13;
    float b = length(p - vec3(0.0, 0.0, 1.85)) - 2.13;
    float h = clamp(0.5 - 0.5 * (b - a) / 0.2, 0.0, 1.0);
    return mix(b, a, h) + 0.2 * h * (1.0 - h);
  }`,blob:`{
    vec3 q = p * 1.6;
    float t = uTime;
    float n = sin(q.x + t * 1.1) * sin(q.y * 1.15 - t * 0.9) * sin(q.z * 0.95 + t * 0.8);
    n += 0.45 * sin(q.x * 1.6 - t * 0.6 + q.z) * sin(q.y * 1.9 + t * 1.2 + q.x * 0.5);
    return (length(p) - 0.92 - 0.085 * n) * 0.78;
  }`,cube:`{
    vec3 q = abs(p) - vec3(0.6);
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - 0.16;
  }`,pill:`{
    float outline = length(vec2(max(abs(p.x) - 0.58, 0.0), p.y)) - 0.42;
    vec2 q = vec2(outline + 0.16, abs(p.z) - 0.16);
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.16;
  }`,torus:`{
    vec2 q = vec2(length(p.xy) - 0.68, p.z);
    return length(q) - 0.3;
  }`,prism:`{
    vec3 q = abs(p);
    float side = max(q.x * 0.866025 + p.y * 0.5, -p.y) - 0.5;
    float d = max(q.z - 0.34, side);
    return d - 0.08;
  }`,diamond:`{
    vec3 q = abs(p);
    return (q.x + q.y * 0.92 + q.z * 1.25 - 0.98) * 0.5;
  }`},h=`
  float rim = tr.mode > 1.5 ? 1.0 - smoothstep(0.3, 0.55, clamp(-dot(rd, tr.n), 0.0, 1.0)) : tr.mode;
  if (rim > 0.0) {
    vec2 offsets[3] = vec2[3](vec2(0.33, 0.33), vec2(-0.33, 0.25), vec2(0.25, -0.33));
    float scatter = (length(tx) + length(ty)) / max(uBound, 1.0);
    for (int k = 0; k < 3; k++) {
      vec2 sub = w + offsets[k] * pixel;
      vec3 subDir = normalize(vec3(sub, 0.0) - camera);
      Trace st = traceSurface(ro, subDir, eps, pixel);
      if (st.mode > 1.5 && (uTint.a > 0.0 || bandOf(clamp(-dot(subDir, st.n), 0.0, 1.0), scatter) < 1.0)) {
        traceInterior(st, subDir, eps);
      }
      color += shadeTrace(st, subDir, background, tone, sub, tx, ty, rx, ry);
    }
    color *= 0.25;
  }`,v=(e,t,r)=>Math.min(r,Math.max(t,e)),p=e=>{let t=String(e||"").trim(),r=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(t);if(r){let e=3===r[1].length?r[1].replace(/./g,e=>e+e):r[1];return[0,2,4].map(t=>parseInt(e.slice(t,t+2),16)/255).concat(1)}let i=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?/i.exec(t);if(i){let e=void 0===i[4]?1:i[4].endsWith("%")?parseFloat(i[4])/100:parseFloat(i[4]);return[i[1],i[2],i[3]].map(e=>v(parseFloat(e)/255,0,1)).concat(v(e,0,1))}return null},x=(e,t,r)=>{let i=e.createShader(t);return i?(e.shaderSource(i,r),e.compileShader(i),i):null},g=(e,t,r)=>{let i=Math.cos(e/2),o=Math.sin(e/2),a=Math.cos(t/2),n=Math.sin(t/2),c=Math.cos(r/2),l=Math.sin(r/2);return[o*a*c-i*n*l,i*n*c+o*a*l,i*a*l-o*n*c,i*a*c+o*n*l]},b=(e,t)=>[e[3]*t[0]+e[0]*t[3]+e[1]*t[2]-e[2]*t[1],e[3]*t[1]-e[0]*t[2]+e[1]*t[3]+e[2]*t[0],e[3]*t[2]+e[0]*t[1]-e[1]*t[0]+e[2]*t[3],e[3]*t[3]-e[0]*t[0]-e[1]*t[1]-e[2]*t[2]],y=(e,t,r)=>{let i=e[0]*t[0]+e[1]*t[1]+e[2]*t[2]+e[3]*t[3],o=i<0?t.map(e=>-e):t;if((i=Math.abs(i))>.9995){let t=e.map((e,t)=>e+(o[t]-e)*r),i=Math.hypot(...t);return t.map(e=>e/i)}let a=Math.acos(i),n=Math.sin(a),c=Math.sin((1-r)*a)/n,l=Math.sin(r*a)/n;return e.map((e,t)=>e*c+o[t]*l)},w=(e,t)=>[Math.sin(.37*e)*t*.35+Math.sin(.71*e+1.3)*t*.12,Math.sin(.29*e+.8)*t*.2+Math.cos(.53*e)*t*.08],T=({text:e="Look closer.",textColor:t,fontFamily:r,fontWeight:T=600,fontSize:E,src:R,fit:M="cover",background:_="transparent",shape:A="torus",shapes:D,size:L=260,refraction:S=1,dispersion:P=.35,reflection:B=1,frost:U=0,color:F="#ffffff",tint:X=0,shadow:I=.5,elevation:k=.4,interaction:q="follow",smoothness:C=.5,wobble:z=.5,spin:N=.3,idle:O=!0,morphOnClick:Y=!0,onShapeChange:G,position:$=[.5,.5],intro:V=!0,maxDevicePixelRatio:W=2,className:H="",style:K,children:j})=>{let J=(0,o.useRef)(null),Q=(0,o.useRef)(null),Z=(0,o.useRef)(null),ee=(0,o.useRef)(null),[et,er]=(0,o.useState)(0),ei=Array.isArray(D)&&D.length?D.filter(e=>n.includes(e)):n,eo={text:String(e??""),textColor:t,fontFamily:r,fontWeight:T,fontSize:E,src:R,fit:M,background:p(_)||[0,0,0,0],shape:n.includes(A)?A:"torus",cycle:ei.length?ei:n,size:Math.max(16,L),ior:1+.5*v(S,0,2),dispersion:v(P,0,1),reflection:v(B,0,2),frost:v(U,0,1),color:p(F)||[1,1,1,1],tint:v(X,0,1),shadow:v(I,0,1),elevation:v(k,0,3),interaction:q,smoothness:v(C,0,1),wobble:v(z,0,1),spin:N,idle:O,morphOnClick:Y,onShapeChange:G,position:[v($?.[0]??.5,0,1),v($?.[1]??.5,0,1)],intro:V,maxRatio:v(W,.5,3)},ea=(0,o.useRef)(eo);return ea.current=eo,(0,o.useEffect)(()=>{ee.current?.()}),(0,o.useEffect)(()=>{let e=J.current,t=Q.current;if(!e||!t)return;let r=t.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"});if(!r)return;let i=r.getExtension("KHR_parallel_shader_compile"),o=x(r,r.VERTEX_SHADER,d),a=new Map,n=e=>{let t,i="content"===e?e:`${e}>${+(S.ratio<1.75)}`;if(a.has(i))return a.get(i);let[n,c,l]=i.split(">"),s=x(r,r.FRAGMENT_SHADER,"content"===i?f:(t="1"===l,`#version 300 es
precision highp float;
uniform vec2 uView;
uniform float uRatio;
uniform float uFocal;
uniform vec3 uCenter;
uniform mat3 uInverse;
uniform float uScale;
uniform float uBound;
uniform float uMorph;
uniform float uRipple;
uniform float uTime;
uniform float uIor;
uniform float uDispersion;
uniform float uReflection;
uniform float uFrost;
uniform vec4 uTint;
uniform float uShadow;
uniform vec3 uLight;
uniform float uPresence;
uniform sampler2D uMedia;
uniform vec4 uMediaRect;
uniform float uMediaOn;
uniform sampler2D uText;
uniform float uTextOn;
uniform vec4 uBackground;
uniform float uPass;
uniform sampler2D uShadowMap;
uniform vec4 uShadowBox;
uniform vec2 uShadowSize;
out vec4 fragColor;

float shapeA(vec3 p) ${m[n]}
float shapeB(vec3 p) ${m[c]}

float field(vec3 p) {
  float d = shapeA(p);
  ${n!==c?"d = mix(d, shapeB(p), uMorph);":""}
  if (uRipple > 0.0) {
    d += uRipple * sin(p.x * 3.1 + uTime * 2.3) * sin(p.y * 3.4 - uTime * 1.9) * sin(p.z * 2.9 + uTime * 1.6);
  }
  return d;
}

float map(vec3 w) {
  return field(uInverse * (w - uCenter)) * uScale;
}

vec3 normalAt(vec3 w) {
  float e = 0.35;
  vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * map(w + k.xyy * e) +
    k.yyx * map(w + k.yyx * e) +
    k.yxy * map(w + k.yxy * e) +
    k.xxx * map(w + k.xxx * e)
  );
}

vec4 content(vec2 w, vec2 gx, vec2 gy) {
  vec2 uv = vec2(w.x, uView.y - w.y) / uView;
  vec2 dx = vec2(gx.x, -gx.y) / uView;
  vec2 dy = vec2(gy.x, -gy.y) / uView;
  vec4 color = uBackground;
  if (uMediaOn > 0.5) {
    vec2 m = (uv - uMediaRect.xy) / uMediaRect.zw;
    vec2 inside = step(vec2(0.0), m) * step(m, vec2(1.0));
    vec4 media = textureGrad(uMedia, m, dx / uMediaRect.zw, dy / uMediaRect.zw) * inside.x * inside.y;
    color = media + color * (1.0 - media.a);
  }
  if (uTextOn > 0.5) {
    vec4 text = textureGrad(uText, uv, dx, dy);
    color = text + color * (1.0 - text.a);
  }
  return color;
}

vec4 frosted(vec2 w, vec2 gx, vec2 gy) {
  if (uFrost <= 0.0) return content(w, gx, gy);
  float r = uFrost * 16.0;
  vec2 bx = gx + vec2(r * 0.35, 0.0);
  vec2 by = gy + vec2(0.0, r * 0.35);
  vec4 sum = content(w, bx, by) * 0.2;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.785398 + 0.3;
    sum += content(w + vec2(cos(a), sin(a)) * r * (0.55 + 0.45 * float(i & 1)), bx, by) * 0.1;
  }
  return sum;
}

vec3 studio(vec3 d) {
  vec2 a = vec2(atan(d.x, d.z), d.y);
  float key = smoothstep(0.42, 0.22, abs(a.x + 0.62)) * smoothstep(0.3, 0.12, abs(a.y - 0.5));
  float strip = smoothstep(0.12, 0.05, abs(a.x - 0.95)) * smoothstep(0.8, 0.35, abs(a.y - 0.05));
  float dome = smoothstep(0.0, 1.0, d.z) * 0.04;
  return vec3(18.0) * key + vec3(8.0) * strip + vec3(dome);
}

vec4 light(vec3 d, float weight) {
  vec3 c = studio(d) * weight;
  float a = clamp(max(c.r, max(c.g, c.b)), 0.0, 1.0);
  return vec4(min(c, vec3(a)), a);
}

vec2 landing(vec3 o, vec3 d, vec2 fallback) {
  if (d.z > -0.0005) return fallback;
  return o.xy + d.xy * (-o.z / d.z);
}

float shadowAt(vec2 w, out float caustic) {
  caustic = 0.0;
  if (uShadow <= 0.0) return 0.0;
  vec3 p = vec3(w, 0.0);
  vec2 footprint = uCenter.xy + uLight.xy / uLight.z * uCenter.z;
  if (length(w - footprint) > uBound * 1.6) return 0.0;
  float t = 2.0;
  float occlusion = 1.0;
  float deepest = 1e5;
  for (int i = 0; i < 28; i++) {
    float h = map(p + uLight * t);
    deepest = min(deepest, h);
    if (h > 0.0) occlusion = min(occlusion, 6.0 * h / t);
    if (t > uCenter.z * 2.6 + uBound * 2.0) break;
    t += clamp(abs(h) * 0.8, 2.0, uBound * 0.25);
  }
  if (deepest > 0.0) return (1.0 - clamp(occlusion, 0.0, 1.0)) * 0.36;
  float depth = -deepest / max(uBound, 1.0);
  caustic = smoothstep(0.12, 0.5, depth) * (uIor - 1.0) * 2.0;
  return exp(-depth * 14.0) * 0.42;
}

vec2 shadowSample(vec2 w) {
  if (uShadow <= 0.0) return vec2(0.0);
  vec2 uv = (w - uShadowBox.xy) / uShadowBox.zw;
  if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) return vec2(0.0);
  vec2 s = textureLod(uShadowMap, uv, 0.0).rg;
  return vec2(s.x * 0.42, s.y * 2.0);
}

vec2 lighting(vec2 w, float under) {
  vec2 s = shadowSample(w);
  float dark = s.x * uShadow * uPresence;
  float glow = clamp(s.y * uShadow * uPresence, 0.0, 1.0) * mix(0.12, 0.3, under);
  return vec2(dark * mix(0.45, 1.0, under), glow);
}

vec4 shade(vec4 color, vec2 factors) {
  vec3 rgb = color.rgb * (1.0 - factors.x);
  float alpha = color.a + factors.x - color.a * factors.x;
  rgb = vec3(factors.y) + rgb * (1.0 - factors.y);
  alpha = factors.y + alpha * (1.0 - factors.y);
  return vec4(rgb, alpha);
}

struct Trace {
  float mode;
  float cover;
  vec3 p;
  vec3 n;
  vec3 q;
  vec3 inside;
  vec3 exitNormal;
  vec3 exitDir;
  float escaped;
  float travel;
  float bounces;
};

Trace traceSurface(vec3 ro, vec3 rd, float eps, float pixel) {
  Trace tr;
  tr.mode = 0.0;
  tr.cover = 0.0;
  tr.p = vec3(0.0);
  tr.n = vec3(0.0, 0.0, 1.0);
  tr.q = vec3(0.0);
  tr.inside = vec3(0.0, 0.0, -1.0);
  tr.exitNormal = vec3(0.0, 0.0, 1.0);
  tr.exitDir = vec3(0.0, 0.0, -1.0);
  tr.escaped = 0.0;
  tr.travel = 0.0;
  tr.bounces = 0.0;
  vec3 oc = ro - uCenter;
  float b = dot(oc, rd);
  float c = dot(oc, oc) - uBound * uBound;
  float disc = b * b - c;
  if (disc <= 0.0 || uPresence <= 0.0) return tr;
  float sq = sqrt(disc);
  float t = max(-b - sq, 0.0);
  float tEnd = -b + sq;
  float closest = 1e5;
  float closestT = t;
  bool hit = false;
  for (int i = 0; i < 96; i++) {
    float d = map(ro + rd * t);
    if (d < closest) {
      closest = d;
      closestT = t;
    }
    if (d < eps) {
      hit = true;
      break;
    }
    t += d * 0.9;
    if (t > tEnd) break;
  }
  if (!hit && closest < pixel * 0.35) {
    hit = true;
    t = closestT;
  }
  if (!hit) {
    tr.cover = clamp(1.0 - closest / (pixel * 1.2), 0.0, 1.0) * uPresence;
    if (tr.cover > 0.0) {
      tr.mode = 1.0;
      tr.p = ro + rd * closestT;
      tr.n = normalAt(tr.p);
    }
    return tr;
  }
  tr.mode = 2.0;
  tr.p = ro + rd * t;
  tr.n = normalAt(tr.p);
  return tr;
}

void traceInterior(inout Trace tr, vec3 rd, float eps) {
  vec3 inside = refract(rd, tr.n, 1.0 / uIor);
  vec3 q = tr.p + inside * eps * 4.0;
  vec3 exitDir = inside;
  bool escaped = false;
  for (int bounce = 0; bounce < 3; bounce++) {
    for (int i = 0; i < 64; i++) {
      float d = map(q);
      if (d > -eps) break;
      float stepLength = max(-d * 0.9, eps);
      q += inside * stepLength;
      tr.travel += stepLength;
    }
    vec3 n2 = normalAt(q);
    tr.exitNormal = n2;
    vec3 out1 = refract(inside, -n2, uIor);
    if (dot(out1, out1) > 0.0) {
      exitDir = out1;
      escaped = true;
      break;
    }
    inside = reflect(inside, -n2);
    q += inside * eps * 4.0;
    tr.bounces += 1.0;
  }
  if (!escaped) exitDir = inside;
  if (exitDir.z > -0.2) exitDir = normalize(vec3(exitDir.xy, -0.2 - abs(exitDir.z)));
  tr.q = q;
  tr.inside = inside;
  tr.exitDir = exitDir;
  tr.escaped = escaped ? 1.0 : 0.0;
}

float bandOf(float cosi, float scatter) {
  return max(smoothstep(0.42, 0.12, cosi), smoothstep(0.06, 0.24, scatter));
}

vec4 shadeTrace(Trace tr, vec3 rd, vec4 background, vec4 tone, vec2 w, vec2 tx, vec2 ty, vec2 rx, vec2 ry) {
  if (tr.mode < 0.5) return background;
  vec3 mirrorDir = reflect(rd, tr.n);
  if (tr.mode < 1.5) {
    vec4 edgeTone = tone * uReflection * 0.8 + light(mirrorDir, uReflection) * 0.5;
    return mix(background, edgeTone + background * (1.0 - edgeTone.a), tr.cover * 0.7);
  }
  float cosi = clamp(-dot(rd, tr.n), 0.0, 1.0);
  float f0 = pow((uIor - 1.0) / (uIor + 1.0), 2.0);
  float fresnel = f0 + (1.0 - f0) * pow(1.0 - cosi, 5.0);
  float band = bandOf(cosi, (length(tx) + length(ty)) / max(uBound, 1.0));

  vec4 mirror = tone * uReflection;
  vec4 transmitted = tone;
  if (band < 1.0) {
    mirror = mirrorDir.z < -0.0005 ? frosted(landing(tr.p, mirrorDir, w), rx, ry) * uReflection : light(mirrorDir, uReflection);
    vec2 hitT = landing(tr.q, tr.exitDir, w);
    vec4 green = frosted(hitT, tx, ty);
    vec4 red = green;
    vec4 blue = green;
    if (tr.escaped > 0.5 && uDispersion > 0.0) {
      vec3 spread = vec3(-1.0, 0.0, 1.0) * uDispersion * 0.06;
      vec3 dirR = refract(tr.inside, -tr.exitNormal, uIor + spread.x);
      vec3 dirB = refract(tr.inside, -tr.exitNormal, uIor + spread.z);
      if (dot(dirR, dirR) > 0.0 && dirR.z < -0.2) red = frosted(landing(tr.q, dirR, hitT), tx, ty);
      if (dot(dirB, dirB) > 0.0 && dirB.z < -0.2) blue = frosted(landing(tr.q, dirB, hitT), tx, ty);
    }
    vec2 factors = lighting(hitT, 0.0);
    red = shade(red, factors);
    green = shade(green, factors);
    blue = shade(blue, factors);
    transmitted = mix(vec4(red.r, green.g, blue.b, green.a), tone, band);
    mirror = mix(mirror, tone * uReflection, band);
  }

  vec3 tint = pow(max(uTint.rgb, vec3(0.001)), vec3(uTint.a * tr.travel / max(uBound, 1.0)));
  transmitted.rgb *= tint;
  float body = (1.0 - dot(tint, vec3(0.3333))) * 0.7;
  transmitted += vec4(uTint.rgb * body, body) * (1.0 - transmitted.a);

  vec4 reflected = mirrorDir.z < -0.0005 ? mirror * fresnel : light(mirrorDir, uReflection * fresnel);
  vec4 glass = reflected + transmitted * (1.0 - reflected.a);
  float edge = 1.0 - smoothstep(0.04, 0.3, cosi);
  glass = mix(glass, mirror + background * (1.0 - mirror.a), edge);
  vec2 facing = normalize(vec2(-0.42, 0.55));
  float rimLight = pow(1.0 - cosi, 3.0) * (0.25 + 0.75 * abs(dot(normalize(tr.n.xy + 1e-5), facing))) * 0.55 * uReflection;
  rimLight *= smoothstep(0.0, 0.08, cosi);
  glass = vec4(rimLight) + glass * (1.0 - rimLight);
  return mix(background, glass, uPresence);
}

void main() {
  if (uPass > 0.5) {
    float caustic;
    float dark = shadowAt(uShadowBox.xy + gl_FragCoord.xy / uShadowSize * uShadowBox.zw, caustic);
    fragColor = vec4(dark / 0.42, caustic * 0.5, 0.0, 1.0);
    return;
  }
  vec2 w = gl_FragCoord.xy / uRatio;
  vec3 camera = vec3(uView * 0.5, uFocal);
  vec3 ro = camera;
  vec3 rd = normalize(vec3(w, 0.0) - camera);
  float pixel = 1.0 / uRatio;
  float eps = 0.25 * pixel;

  Trace tr = traceSurface(ro, rd, eps, pixel);
  if (tr.mode > 1.5) traceInterior(tr, rd, eps);
  vec2 hitT = tr.mode > 1.5 ? landing(tr.q, tr.exitDir, w) : w;
  vec2 hitR = tr.mode > 0.5 ? landing(tr.p, reflect(rd, tr.n), w) : w;
  vec2 tx = dFdx(hitT);
  vec2 ty = dFdy(hitT);
  vec2 rx = dFdx(hitR);
  vec2 ry = dFdy(hitR);
  vec2 wx = dFdx(w);
  vec2 wy = dFdy(w);

  vec4 background = shade(content(w, wx, wy), lighting(w, 1.0));
  vec4 tone = tr.mode > 0.5 ? content(uCenter.xy, vec2(uBound * 1.4, 0.0), vec2(0.0, uBound * 1.4)) : vec4(0.0);
  vec4 color = shadeTrace(tr, rd, background, tone, w, tx, ty, rx, ry);
  ${t?h:""}
  fragColor = color;
}`)),u=r.createProgram();r.attachShader(u,o),r.attachShader(u,s),r.linkProgram(u);let d={program:u,fragment:s,uniforms:null,failed:!1};return a.set(i,d),d},p=e=>{if(e.failed)return!1;if(e.uniforms)return!0;if(i&&!r.getProgramParameter(e.program,i.COMPLETION_STATUS_KHR))return!1;if(!r.getProgramParameter(e.program,r.LINK_STATUS))return console.error(r.getShaderInfoLog(e.fragment)||r.getProgramInfoLog(e.program)),e.failed=!0,!1;let t={},o=r.getProgramParameter(e.program,r.ACTIVE_UNIFORMS);for(let i=0;i<o;i++){let o=r.getActiveUniform(e.program,i);o&&(t[o.name]=r.getUniformLocation(e.program,o.name))}return e.uniforms=t,!0},T=window.matchMedia("(prefers-reduced-motion: reduce)").matches,E=r.createVertexArray(),R=()=>{let e=r.createTexture();return r.bindTexture(r.TEXTURE_2D,e),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR_MIPMAP_LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,new Uint8Array(4)),r.generateMipmap(r.TEXTURE_2D),e},M=R(),_=R(),A=r.createTexture();r.bindTexture(r.TEXTURE_2D,A),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,160,160,0,r.RGBA,r.UNSIGNED_BYTE,null);let D=r.createFramebuffer();r.bindFramebuffer(r.FRAMEBUFFER,D),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,A,0),r.bindFramebuffer(r.FRAMEBUFFER,null);let L=document.createElement("canvas"),S={width:1,height:1,ratio:1},P={src:null,clip:null,image:null,ready:!1,width:1,height:1},B={key:"",ready:!1},U={x:0,y:0,inside:!1,down:!1,grabbed:!1,offsetX:0,offsetY:0,startX:0,startY:0},F={x:0,y:0,vx:0,vy:0,spin:0,ripple:0,dirX:1,dirY:0,anchorX:0,anchorY:0},X={stretch:1,vstretch:0,tiltX:0,vtiltX:0,tiltY:0,vtiltY:0,scale:0,vscale:0},I=!1,k=!1,q={from:ea.current.shape,to:ea.current.shape,t:1,pending:null},C=ea.current.shape,z=ea.current.intro&&!T&&0===et?0:1;1===z&&(X.scale=1);let N=0,O=20*Math.random(),Y=0,G=!1,$=0,V=0,W=1e3/60,H=0,K=!1,j=!0,ei="hidden"!==document.visibilityState,eo=!1,en=null,ec=()=>{let i=ea.current,o=getComputedStyle(e),a=i.fontFamily||o.fontFamily||"sans-serif",n=i.textColor||o.color||"#ffffff",c=t.width,l=t.height,s=[i.text,a,n,i.fontWeight,i.fontSize,c,l].join("|");if(s===B.key)return;B.key=s,L.width=c,L.height=l;let u=L.getContext("2d");u.clearRect(0,0,c,l);let d=i.text.split("\n");if(i.text.trim()){let e=S.ratio,t=e=>`${i.fontWeight} ${e}px ${a}`,r=i.fontSize?i.fontSize*e:.36*l;i.fontSize||(u.font=t(100),r=Math.min(.84*c*100/Math.max(...d.map(e=>u.measureText(e).width),1),.64*l/(1.02*d.length))),u.font=t(r),u.fillStyle=n,u.textAlign="center",u.textBaseline="alphabetic","letterSpacing"in u&&(u.letterSpacing=`${-.03*r}px`);let o=u.measureText("Hg"),s=o.actualBoundingBoxAscent||.72*r,f=o.actualBoundingBoxDescent||.2*r,m=1.02*r,h=(l-(m*(d.length-1)+s+f))/2+s;d.forEach(e=>{u.fillText(e,c/2,h),h+=m})}r.bindTexture(r.TEXTURE_2D,_),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,L),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.generateMipmap(r.TEXTURE_2D),B.ready=!!i.text.trim()},el=()=>{P.clip&&(P.clip.pause(),P.clip.removeAttribute("src"),P.clip.load(),P.clip=null)},es=()=>{let e=ea.current;if(e.src!==P.src&&(el(),P.src=e.src,P.ready=!1,P.image=null,e.src))if(u.test(e.src)){let t=document.createElement("video");t.crossOrigin="anonymous",t.muted=!0,t.loop=!0,t.playsInline=!0,t.autoplay=!0,t.preload="auto",t.src=e.src,t.addEventListener("loadeddata",()=>{P.clip===t&&(P.width=t.videoWidth||1,P.height=t.videoHeight||1,P.ready=!0,ex())}),t.play().catch(()=>{}),P.clip=t}else{let t=new Image;t.crossOrigin="anonymous",t.decoding="async",t.onload=()=>{G||P.image!==t||(P.width=t.naturalWidth||1,P.height=t.naturalHeight||1,r.bindTexture(r.TEXTURE_2D,M),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,t),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.generateMipmap(r.TEXTURE_2D),P.ready=!0,ex())},t.src=e.src,P.image=t}},eu=!1,ed=()=>{eu=!0,ex()},ef=()=>Math.min(ea.current.size/2,.36*Math.min(S.width,S.height)),em=(e,t)=>{r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,M),r.uniform1i(e.uMedia,0),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,_),r.uniform1i(e.uText,1),r.uniform2f(e.uView,S.width,S.height),r.uniform1f(e.uRatio,S.ratio);let i=[0,0,1,1];if(P.ready){let e=S.width/S.height,r=P.width/P.height;if(r>e==("contain"!==t.fit)){let t=r/e;i=[(1-t)/2,0,t,1]}else{let t=e/r;i=[0,(1-t)/2,1,t]}}r.uniform4f(e.uMediaRect,i[0],i[1],i[2],i[3]),r.uniform1f(e.uMediaOn,+!!P.ready),r.uniform1f(e.uTextOn,+!!B.ready);let o=t.background;r.uniform4f(e.uBackground,o[0]*o[3],o[1]*o[3],o[2]*o[3],o[3])},eh=()=>{let e=ea.current,t=ef(),r=e.idle&&!T?w(O,t):[0,0],i=1.08*t;F.anchorX=v(F.x,i,Math.max(i,S.width-i))-r[0],F.anchorY=v(F.y,i,Math.max(i,S.height-i))-r[1]},ev=(e,t,r,i,o)=>{let a=`v${e}`,n=Math.max(1,Math.ceil(o/(1/240))),c=o/n;for(let o=0;o<n;o++)X[a]+=(r*r*(t-X[e])-2*i*r*X[a])*c,X[e]+=X[a]*c;let l=5e-4>Math.abs(t-X[e])&&.002>Math.abs(X[a]);return l&&(X[e]=t,X[a]=0),!l},ep=i=>{let o;if(Y=0,eu&&(eu=!1,(()=>{let r=ea.current,i=e.getBoundingClientRect(),o=Math.max(1,i.width),a=Math.max(1,i.height),n=Math.min(window.devicePixelRatio||1,r.maxRatio,Math.sqrt(5e6/(o*a))),c=Math.max(1,Math.round(o*n)),l=Math.max(1,Math.round(a*n));if((t.width!==c||t.height!==l)&&(t.width=c,t.height=l),S.width=o,S.height=a,S.ratio=c/o,I){if("drag"===r.interaction){let e=1.08*ef();F.anchorX=v(F.anchorX,e,Math.max(e,o-e)),F.anchorY=v(F.anchorY,e,Math.max(e,a-e))}}else F.x=r.position[0]*o,F.y=r.position[1]*a,F.anchorX=F.x,F.anchorY=F.y,I=!0;ec()})()),eo)return;let a=i-V;if(V=i,a>2&&a<100&&(W+=(a-W)*.1),K&&H<Math.round(12/W)-1){H+=1,j&&ei&&(Y=requestAnimationFrame(ep));return}H=0;let u=ea.current,d=v((i-$)/1e3||0,0,.05);$=Math.max($,i),N+=d;let f=!1;if(u.shape!==C&&(C=u.shape,q.pending=u.shape),q.pending&&q.t>=1&&(p(n(`${q.to}>${q.pending}`))&&(n(`${q.pending}>${q.pending}`),q.from=q.to,q.to=q.pending,q.pending=null,q.t=0,X.vstretch-=2.5*u.wobble,q.to!==q.from&&u.onShapeChange?.(q.to)),f=!0),q.t<1&&(q.t=Math.min(1,q.t+d/(T?.35:.85)),f=!0),u.morphOnClick&&u.cycle.length>1&&!q.pending){let e=u.cycle.indexOf(q.to);n(`${q.to}>${u.cycle[(e+1)%u.cycle.length]}`)}let m=ef();U.grabbed||"drag"===u.interaction||(F.anchorX=u.position[0]*S.width,F.anchorY=u.position[1]*S.height);let h=u.idle&&!T;h&&!U.grabbed&&(O+=d,f=!0);let x=h?w(O,m):[0,0],R=F.anchorX+x[0],_=F.anchorY+x[1];"follow"===u.interaction&&U.inside&&(R=U.x,_=U.y);let L=(U.grabbed?34:24)*Math.pow(.18,u.smoothness)*(T?1.6:1),B=Math.max(1,Math.ceil(d/(1/240))),G=d/B;if(U.grabbed&&(R=U.x-U.offsetX,_=U.y-U.offsetY,k=!1),k){let e=1.08*m;for(let t=0;t<B;t++){F.x+=F.vx*G,F.y+=F.vy*G;let t=Math.exp(-(1.4*G));F.vx*=t,F.vy*=t,(F.x<e||F.x>S.width-e)&&(F.x=v(F.x,e,Math.max(e,S.width-e)),X.vstretch-=Math.min(4,.0016*Math.abs(F.vx))*u.wobble,F.vx*=-.62),(F.y<e||F.y>S.height-e)&&(F.y=v(F.y,e,Math.max(e,S.height-e)),X.vstretch-=Math.min(4,.0016*Math.abs(F.vy))*u.wobble,F.vy*=-.62)}30>Math.hypot(F.vx,F.vy)&&(k=!1,eh()),f=!0}else{for(let e=0;e<B;e++)F.vx+=(L*L*(R-F.x)-1.72*L*F.vx)*G,F.vy+=(L*L*(_-F.y)-1.72*L*F.vy)*G,F.x+=F.vx*G,F.y+=F.vy*G;(Math.abs(R-F.x)+Math.abs(_-F.y)>.05||Math.hypot(F.vx,F.vy)>.5)&&(f=!0)}let J=Math.hypot(F.vx,F.vy);J>1&&(F.dirX=F.vx/J,F.dirY=F.vy/J),f=ev("stretch",1+v(J/1800,0,.55)*u.wobble*!T,13,.32,d)||f;let Q=45e-5*!T;f=ev("tiltX",v(F.vy*Q,-.7,.7),9,.5,d)||f,f=ev("tiltY",v(F.vx*Q,-.7,.7),9,.5,d)||f,!T&&("blob"===q.to||"blob"===q.from&&q.t<1)&&(f=!0),!T&&u.spin&&(F.spin+=d*u.spin,f=!0);let ee=n(q.t<1?`${q.from}>${q.to}`:`${q.to}>${q.to}`);if(p(ee)?en=ee:f=!0,en&&(z<1&&(z=Math.min(1,z+d/.5),f=!0),f=ev("scale",1,11,.52,d)||f),F.ripple+=((q.t<1?.05*u.wobble*Math.sin(Math.PI*q.t):0)-F.ripple)*(1-Math.exp(-d/.08)),P.clip&&P.ready&&!P.clip.paused&&(r.bindTexture(r.TEXTURE_2D,M),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,P.clip),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.generateMipmap(r.TEXTURE_2D),f=!0),!en){let e=n("content");p(e)&&(r.viewport(0,0,t.width,t.height),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT),r.useProgram(e.program),r.bindVertexArray(E),em(e.uniforms,u),r.drawArrays(r.TRIANGLES,0,3)),j&&ei&&(Y=requestAnimationFrame(ep));return}let et=(o=v(q.t,0,1))*o*o*(o*(6*o-15)+10),er=m/(c[q.from]+(c[q.to]-c[q.from])*et),el=Math.max(.001,X.scale),es=y(g(...l[q.from]),g(...l[q.to]),et),ed=s[q.from][0]+(s[q.to][0]-s[q.from][0])*et,ex=s[q.from][1]+(s[q.to][1]-s[q.from][1])*et,eg=F.spin%(2*Math.PI),eb=y([0,0,0,1],g(0,eg,0),ed),ey=y([0,0,0,1],g(0,0,eg),ex);es=b(b(g(.18*Math.sin(.6*F.spin)*ed,0,0),eb),es),es=b(ey,es);let ew=(([e,t,r,i])=>[1-2*(t*t+r*r),2*(e*t+r*i),2*(e*r-t*i),2*(e*t-r*i),1-2*(e*e+r*r),2*(t*r+e*i),2*(e*r+t*i),2*(t*r-e*i),1-2*(e*e+t*t)])(es=b(g(X.tiltX,X.tiltY,0),es)),eT=Math.max(.2,X.stretch),eE=1/Math.sqrt(eT),eR=F.dirX,eM=-F.dirY,e_=[1/eE+(1/eT-1/eE)*eR*eR,(1/eT-1/eE)*eR*eM,0,(1/eT-1/eE)*eR*eM,1/eE+(1/eT-1/eE)*eM*eM,0,0,0,1/eE],eA=[ew[0],ew[3],ew[6],ew[1],ew[4],ew[7],ew[2],ew[5],ew[8]],eD=new Float32Array(9);for(let e=0;e<3;e++)for(let t=0;t<3;t++){let r=0;for(let i=0;i<3;i++)r+=eA[3*i+t]*e_[3*e+i];eD[3*e+t]=r/(er*el)}let eL=Math.min(eT,eE),eS=Math.max(eT,eE),eP=1.6*Math.max(S.width,S.height),eB=er*(.35+u.elevation),eU=S.height-F.y,eF=S.width/2+(F.x-S.width/2)*((eP-eB)/eP),eX=S.height/2+(eU-S.height/2)*((eP-eB)/eP),eI=Z.current;if(eI){let e=m*el*2;eI.style.width=`${e.toFixed(1)}px`,eI.style.height=`${e.toFixed(1)}px`,eI.style.transform=`translate3d(${(F.x-e/2).toFixed(1)}px, ${(F.y-e/2).toFixed(1)}px, 0)`}let ek=en.uniforms;r.useProgram(en.program),r.bindVertexArray(E),em(ek,u),r.uniform1f(ek.uFocal,eP),r.uniform3f(ek.uCenter,eF,eX,eB),r.uniformMatrix3fv(ek.uInverse,!1,eD),r.uniform1f(ek.uScale,er*el*eL);let eq=m*el*eS*1.08+2;r.uniform1f(ek.uBound,eq),r.uniform1f(ek.uMorph,et),r.uniform1f(ek.uRipple,F.ripple),r.uniform1f(ek.uTime,T?0:N),r.uniform1f(ek.uIor,u.ior),r.uniform1f(ek.uDispersion,u.dispersion),r.uniform1f(ek.uReflection,u.reflection),r.uniform1f(ek.uFrost,u.frost),r.uniform4f(ek.uTint,u.color[0],u.color[1],u.color[2],1.6*u.tint),r.uniform1f(ek.uShadow,u.shadow);let eC=[-.42,.55,1],ez=Math.hypot(...eC);r.uniform3f(ek.uLight,eC[0]/ez,eC[1]/ez,eC[2]/ez),r.uniform1f(ek.uPresence,z);let eN=1.6*eq*1.0389610389610389+1,eO=eF+eC[0]/eC[2]*eB,eY=eX+eC[1]/eC[2]*eB;r.uniform4f(ek.uShadowBox,eO-eN,eY-eN,2*eN,2*eN),r.uniform2f(ek.uShadowSize,160,160),r.uniform1i(ek.uShadowMap,2),r.activeTexture(r.TEXTURE2),r.bindTexture(r.TEXTURE_2D,null),u.shadow>0&&(r.bindFramebuffer(r.FRAMEBUFFER,D),r.viewport(0,0,160,160),r.uniform1f(ek.uPass,1),r.drawArrays(r.TRIANGLES,0,3),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindTexture(r.TEXTURE_2D,A)),r.viewport(0,0,t.width,t.height),r.clearColor(0,0,0,0),r.clear(r.COLOR_BUFFER_BIT),r.uniform1f(ek.uPass,0),r.drawArrays(r.TRIANGLES,0,3),K=!U.grabbed&&!k&&q.t>=1&&!q.pending&&z>=1&&1>=Math.abs(u.spin)&&120>Math.hypot(F.vx,F.vy)&&Math.abs(X.vstretch)+Math.abs(X.vtiltX)+Math.abs(X.vtiltY)+Math.abs(X.vscale)<.05,f&&j&&ei&&(Y=requestAnimationFrame(ep))},ex=()=>{!Y&&!eo&&j&&ei&&($=performance.now(),Y=requestAnimationFrame(ep))};ee.current=()=>{K=!1,es(),ed(),ex()};let eg=t=>{let r=e.getBoundingClientRect();return{x:t.clientX-r.left,y:t.clientY-r.top,inside:t.clientX>=r.left&&t.clientX<=r.right&&t.clientY>=r.top&&t.clientY<=r.bottom}},eb=e=>{let t=eg(e);U.x=t.x,U.y=t.y,U.inside=t.inside,(t.inside||U.grabbed)&&(K=!1),ex()},ey=t=>{let r=ea.current,i=eg(t);if(!i.inside)return;U.x=i.x,U.y=i.y,U.inside=!0,U.down=!0;let o=Math.hypot(i.x-F.x,i.y-F.y)<1.1*ef();"drag"===r.interaction&&o&&(U.grabbed=!0,e.setAttribute("data-grabbing",""),k=!1,U.offsetX=i.x-F.x,U.offsetY=i.y-F.y),U.startX=i.x,U.startY=i.y,K=!1,ex()},ew=t=>{let r=ea.current;if(!U.down)return;U.down=!1;let i=eg(t),o=Math.hypot(i.x-U.startX,i.y-U.startY)>6,a=Math.hypot(i.x-F.x,i.y-F.y)<1.1*ef();if(U.grabbed&&(U.grabbed=!1,e.removeAttribute("data-grabbing"),(k=Math.hypot(F.vx,F.vy)>60)||eh()),!o&&a&&i.inside&&(X.vstretch-=3*r.wobble,r.morphOnClick&&r.cycle.length>1)){let e=r.cycle.indexOf(q.pending||q.to);q.pending=r.cycle[(e+1)%r.cycle.length]}"mouse"!==t.pointerType&&(U.inside=!1),K=!1,ex()},eT=()=>{K=!1,U.inside=!1,U.down=!1,U.grabbed&&(U.grabbed=!1,e.removeAttribute("data-grabbing"),eh()),ex()};window.addEventListener("pointermove",eb,{passive:!0}),window.addEventListener("pointerdown",ey,{passive:!0}),window.addEventListener("pointerup",ew,{passive:!0}),window.addEventListener("pointercancel",eT,{passive:!0}),document.documentElement.addEventListener("pointerleave",eT);let eE=e=>{e.preventDefault(),eo=!0,cancelAnimationFrame(Y),Y=0},eR=()=>er(e=>e+1);t.addEventListener("webglcontextlost",eE),t.addEventListener("webglcontextrestored",eR);let eM=new ResizeObserver(()=>{ed(),ex()});eM.observe(e);let e_=()=>{P.clip&&(j&&ei?P.clip.play().catch(()=>{}):P.clip.pause())},eA=new IntersectionObserver(e=>{j=e.some(e=>e.isIntersecting),e_(),ex()});eA.observe(e);let eD=()=>{ei="hidden"!==document.visibilityState,e_(),ex()};document.addEventListener("visibilitychange",eD);let eL=new MutationObserver(()=>{ec(),ex()});return eL.observe(document.documentElement,{attributes:!0,attributeFilter:["class","style","data-theme"]}),document.fonts?.ready&&document.fonts.ready.then(()=>{G||(B.key="",ec(),ex())}),ed(),n("content"),n(`${ea.current.shape}>${ea.current.shape}`),es(),ex(),()=>{G=!0,cancelAnimationFrame(Y),ee.current=null,eM.disconnect(),eA.disconnect(),eL.disconnect(),window.removeEventListener("pointermove",eb),window.removeEventListener("pointerdown",ey),window.removeEventListener("pointerup",ew),window.removeEventListener("pointercancel",eT),document.documentElement.removeEventListener("pointerleave",eT),document.removeEventListener("visibilitychange",eD),t.removeEventListener("webglcontextlost",eE),t.removeEventListener("webglcontextrestored",eR),el(),r.isContextLost()||(a.forEach(e=>{r.deleteProgram(e.program),r.deleteShader(e.fragment)}),r.deleteShader(o),r.deleteTexture(M),r.deleteTexture(_),r.deleteTexture(A),r.deleteFramebuffer(D),r.deleteVertexArray(E))}},[et]),(0,i.jsxs)("div",{ref:J,className:`group relative h-full w-full overflow-hidden ${H}`.trim(),style:K,"data-interaction":q,"data-clickable":Y?"":void 0,children:[(0,i.jsx)("canvas",{ref:Q,className:"absolute inset-0 block h-full w-full","aria-hidden":"true"}),(0,i.jsx)("div",{ref:Z,className:a["drag"===q?"drag":"static"===q&&Y?"button":"none"],"aria-hidden":"true"}),e?(0,i.jsx)("p",{className:"sr-only whitespace-pre-line",children:e}):null,j?(0,i.jsx)("div",{className:"pointer-events-none absolute inset-0 [&>*]:pointer-events-auto",children:j}):null]})}}}]);