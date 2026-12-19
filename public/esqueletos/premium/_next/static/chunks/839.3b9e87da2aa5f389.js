"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[839],{6839:(e,t,r)=>{r.r(t),r.d(t,{default:()=>A});var a=r(243),o=r(531);let i=["#1e3fd8","#f6f8ff","#a5d8ff","#38bdf8"],l=" =+xX0S8#@",u='"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',n={horizon:0,pinch:1,rise:2,eclipse:3},f={none:0,wave:1,burst:2},c=`#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,s=`
float hash12(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
`,m=`#version 300 es
precision highp float;
precision highp int;
uniform float uAspect;
uniform float uTime;
uniform int uShape;
uniform vec3 uRamp[8];
uniform int uCount;
uniform float uScale;
uniform float uSoftness;
uniform float uFlow;
uniform vec2 uSeed;
uniform vec4 uTrail[24];
uniform float uRadius;
uniform vec4 uClicks[4];
uniform int uClickEffect;
uniform float uIntro;
uniform float uFrame;
in vec2 vUv;
layout(location = 0) out vec4 outColor;
layout(location = 1) out vec4 outAux;
${s}
vec2 hash22(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash22(i), f);
  float b = dot(hash22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return 0.5 + 0.5 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec3 labToRgb(vec3 lab) {
  float l = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 encode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 horizon(vec2 p, float time, out float order) {
  float span = 0.5 * max(uAspect, 1.0);
  float x = p.x / span;
  float arch = -0.17 - 0.2 * x * x + 0.02 * sin(time * 0.6);
  float soft = mix(0.05, 0.22, uSoftness);
  float edge = p.y - arch;
  float rim = 0.38 * smoothstep(-soft, 0.42, edge);
  vec2 sun = vec2(0.08 * sin(time * 0.31) * span, 0.58);
  float spread = length((p - sun) / vec2(0.95 * span, 0.75));
  float sky = mix(0.55, 1.0, smoothstep(0.2, 0.95, spread));
  order = clamp(edge * 1.3, 0.0, 1.0);
  return vec3(rim, sky, smoothstep(0.18, 0.62, edge));
}

vec3 pinch(vec2 p, float time, out float order) {
  float span = 0.5 * max(uAspect, 0.75);
  float x = p.x / span;
  float sway = 0.02 * sin(x * 1.7 + time * 0.55);
  float breathe = 1.0 + 0.06 * sin(time * 0.8);
  float width = (0.13 + 0.22 * x * x) * breathe * mix(0.85, 1.2, uSoftness);
  float y = abs(p.y - sway) / width;
  float t = exp(-pow(y, 2.2)) * (0.42 + 0.58 * exp(-x * x * 1.8));
  order = clamp(abs(p.y - sway) * 2.4 + abs(x) * 0.3, 0.0, 1.0);
  return vec3(t, t, 0.0);
}

vec3 rise(vec2 p, float time, out float order) {
  float wide = max(uAspect, 0.9);
  vec2 center = vec2(0.05 * sin(time * 0.45) * wide, -0.7);
  vec2 radius = vec2(0.82 * wide, 0.64 * (1.0 + 0.04 * sin(time * 0.8)));
  float d = length((p - center) / radius);
  float soft = mix(0.6, 1.15, uSoftness);
  float t = clamp(pow(clamp(1.0 - d, 0.0, 1.0), soft) * 1.35, 0.0, 1.0);
  order = clamp((d - 0.2) * 1.3, 0.0, 1.0);
  return vec3(t, t, 0.0);
}

vec3 eclipse(vec2 p, float time, out float order) {
  float fit = min(1.0, uAspect * 1.25);
  float r = 0.23 * fit * (1.0 + 0.015 * sin(time * 0.9));
  float angle = atan(p.y, p.x);
  float rays = noise(vec2(cos(angle), sin(angle)) * 2.2 + time * 0.08) * 0.8 + 0.6;
  float d = length(p) - r;
  float reach = mix(0.07, 0.15, uSoftness) * rays * fit;
  float t = smoothstep(-0.006, 0.006 + 0.02 * uSoftness, d) * exp(-max(d, 0.0) / reach);
  order = clamp(d * 2.0, 0.0, 1.0);
  return vec3(t, t, 0.0);
}

vec4 tone(float t) {
  float x = smoothstep(0.3, 1.0, t) * float(uCount - 1);
  int index = int(floor(x));
  return vec4(mix(uRamp[index], uRamp[min(index + 1, uCount - 1)], fract(x)), smoothstep(0.0, 0.38, t));
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  float time = uTime;
  vec2 q = p / uScale;
  vec2 warp = vec2(
    noise(q * 1.6 + uSeed + vec2(0.0, time * 0.3)),
    noise(q * 1.6 + uSeed.yx + vec2(4.3, -time * 0.24))
  ) - 0.5;
  q += warp * uFlow * (uShape == 3 ? 0.04 : 0.18);
  float order = 0.0;
  vec3 shape;
  if (uShape == 0) shape = horizon(q, time, order);
  else if (uShape == 1) shape = pinch(q, time, order);
  else if (uShape == 2) shape = rise(q, time, order);
  else shape = eclipse(q, time, order);

  float reveal = clamp((uIntro * 1.45 - order) / 0.45, 0.0, 1.0);
  reveal = reveal * reveal * (3.0 - 2.0 * reveal);

  float scramble = 0.0;
  for (int i = 0; i < 24; i++) {
    vec4 point = uTrail[i];
    if (point.z <= 0.0) continue;
    vec2 d = p - point.xy;
    scramble = max(scramble, point.z * exp(-dot(d, d) / (uRadius * uRadius)));
  }
  for (int i = 0; i < 4; i++) {
    vec4 c = uClicks[i];
    if (c.w <= 0.0) continue;
    float d = length(p - c.xy);
    if (uClickEffect == 1) {
      scramble = max(scramble, exp(-pow((d - c.z * 0.75) / 0.06, 2.0)) * c.w);
    } else if (uClickEffect == 2) {
      float size = 0.08 + 0.22 * (1.0 - exp(-c.z * 5.0));
      scramble = max(scramble, (1.0 - smoothstep(size * 0.6, size, d)) * c.w);
    }
  }
  vec2 t = clamp(shape.xy * mix(0.7, 1.0, reveal), 0.0, 1.0);
  vec4 mixed = mix(tone(t.x), tone(t.y), shape.z);
  vec3 color = encode(labToRgb(mixed.rgb));
  float alpha = mixed.a * reveal;
  float dither = (hash12(gl_FragCoord.xy + uFrame * 13.7) - 0.5) / 255.0;
  outColor = clamp(vec4(color * alpha + dither, alpha + dither), 0.0, 1.0);
  outAux = vec4(reveal, scramble, 0.0, 1.0);
}`,h=`
uniform sampler2D uField;
uniform sampler2D uAux;
uniform sampler2D uAtlas;
uniform vec2 uResolution;
uniform vec2 uCell;
uniform vec2 uOffset;
uniform vec2 uAtlasGrid;
uniform float uCount;
uniform float uDensity;
uniform float uOpacity;
uniform float uFlicker;
uniform float uDepth;
uniform float uGlyphTime;
uniform float uSeedValue;
uniform float uLight;
${s}
float sampleGlyph(float index, vec2 local, vec2 coord, float soft) {
  float column = mod(index, uAtlasGrid.x);
  float row = floor(index / uAtlasGrid.x);
  vec2 atlasUv = vec2((column + local.x) / uAtlasGrid.x, (row + 1.0 - local.y) / uAtlasGrid.y);
  vec2 continuous = coord / uAtlasGrid;
  float scale = exp2(soft);
  return textureGrad(uAtlas, atlasUv, dFdx(continuous) * scale, dFdy(continuous) * scale).a;
}

vec4 glyphAt(vec2 px) {
  vec2 coord = (px - uOffset) / uCell;
  vec2 cell = floor(coord);
  vec2 local = coord - cell;
  vec2 uv = clamp(((cell + 0.5) * uCell + uOffset) / uResolution, vec2(0.0), vec2(1.0));
  vec4 field = texture(uField, uv);
  vec4 aux = texture(uAux, uv);
  vec3 visible = uLight > 0.5 ? field.rgb + (1.0 - field.a) : field.rgb;
  float luma = dot(visible, vec3(0.2126, 0.7152, 0.0722));
  float value = uLight > 0.5 ? clamp((1.0 - luma) * 1.5, 0.0, 1.0) : luma;
  float pick = hash12(cell + uSeedValue * 7.31);
  float level = hash12(cell * 1.73 + 4.1 + uSeedValue);
  float tick = floor(uGlyphTime * 9.0 + level * 9.0);
  float wobble = (hash12(cell * 2.31 + tick * 17.7) - 0.5) * uFlicker * 0.4 + (level - 0.5) * 0.1;
  float tone = clamp(pow(value, 0.75) + wobble, 0.0, 1.0);
  float index = floor(tone * (uCount - 1.0) + 0.5);
  float decode = max(aux.g, 1.0 - aux.r);
  if (decode > 0.02) {
    float frame = floor(uGlyphTime * 20.0);
    if (hash12(cell * 3.7 + frame * 5.3) < decode * 1.25) index = 1.0 + floor(hash12(cell + frame * 1.37) * (uCount - 1.0));
  }
  float present = step(pick, uDensity * mix(1.0, 0.3 + tone * 1.1, 0.55));
  float cutoff = smoothstep(0.03, 0.1, value);
  float focus = step(hash12(cell * 0.71 + 9.2 + uSeedValue), uDepth);
  float coverage = sampleGlyph(index, local, coord, focus * 1.2);
  float alpha = uOpacity * present * cutoff * coverage * mix(1.0, 0.35 + 0.65 * level, 0.55) * (1.0 - focus * 0.5);
  if (uLight < 0.5) {
    vec3 light = field.rgb * 0.55 + vec3(0.03) * field.a;
    return vec4(light * alpha, 0.6 * field.a * alpha);
  }
  vec3 ink = visible * 0.8;
  return vec4(ink * alpha, alpha);
}
`,d=`#version 300 es
precision highp float;
uniform float uDownscale;
in vec2 vUv;
out vec4 outColor;
${h}
void main() {
  outColor = glyphAt(gl_FragCoord.xy * uDownscale);
}`,p=`#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uStep;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec4 sum = texture(uSource, vUv) * 0.2270270270;
  sum += texture(uSource, vUv + uStep * 1.3846153846) * 0.3162162162;
  sum += texture(uSource, vUv - uStep * 1.3846153846) * 0.3162162162;
  sum += texture(uSource, vUv + uStep * 3.2307692308) * 0.0702702703;
  sum += texture(uSource, vUv - uStep * 3.2307692308) * 0.0702702703;
  outColor = sum;
}`,v=`#version 300 es
precision highp float;
uniform sampler2D uHalo;
uniform float uGlow;
uniform float uGradient;
uniform float uGrain;
uniform float uFrame;
in vec2 vUv;
out vec4 outColor;
${h}
void main() {
  vec4 base = texture(uField, vUv) * uGradient;
  vec4 glyph = glyphAt(gl_FragCoord.xy);
  vec4 halo = texture(uHalo, vUv) * uGlow;
  vec4 color;
  if (uLight < 0.5) {
    color = base + glyph + halo;
  } else {
    color = glyph + base * (1.0 - glyph.a);
    color += halo * 0.6 * (1.0 - color.a);
  }
  float grain = (hash12(gl_FragCoord.xy + uFrame * vec2(17.0, 59.0)) + hash12(gl_FragCoord.xy * 1.31 + uFrame * 7.0) - 1.0) * uGrain;
  float body = clamp(color.a, 0.0, 1.0);
  color.rgb += grain * (0.25 + body) * 0.5;
  color.a = clamp(color.a, 0.0, 1.0);
  color.rgb = clamp(color.rgb, 0.0, color.a);
  outColor = color;
}`,x=(e,t,r)=>Math.min(r,Math.max(t,e)),g=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4,E=(e,t,r)=>{let a=e.createShader(t);return a?(e.shaderSource(a,r),e.compileShader(a),a):null},T=(e,t)=>{let r=E(e,e.VERTEX_SHADER,c),a=E(e,e.FRAGMENT_SHADER,t),o=e.createProgram();return r&&a&&o?(e.attachShader(o,r),e.attachShader(o,a),e.linkProgram(o),e.deleteShader(r),e.deleteShader(a),{program:o,uniforms:{}}):null},y=(e,t)=>{if(!e.getProgramParameter(t.program,e.LINK_STATUS))return!1;let r=e.getProgramParameter(t.program,e.ACTIVE_UNIFORMS);for(let a=0;a<r;a++){let r=e.getActiveUniform(t.program,a);if(!r)continue;let o=r.name.replace(/\[0\]$/,"");t.uniforms[o]=e.getUniformLocation(t.program,o)}return!0},R=(e,t)=>({textures:Array.from({length:t},()=>{let t=e.createTexture();return e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),t}),framebuffer:e.createFramebuffer(),width:0,height:0}),b=(e,t,r,a)=>{(t.width!==r||t.height!==a)&&(t.width=r,t.height=a,e.bindFramebuffer(e.FRAMEBUFFER,t.framebuffer),t.textures.forEach((t,o)=>{e.bindTexture(e.TEXTURE_2D,t),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,r,a,0,e.RGBA,e.UNSIGNED_BYTE,null),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+o,e.TEXTURE_2D,t,0)}),e.bindFramebuffer(e.FRAMEBUFFER,null))},w=(e,t,r)=>{let a=[...new Set([...t].filter(e=>"\n"!==e&&"\r"!==e))];a.length||a.push(" ");let o=`300 ${Math.round(78)}px ${r}`,i=Math.min(16,a.length),l=Math.ceil(a.length/i),u=document.createElement("canvas");u.width=60*i,u.height=100*l;let n=u.getContext("2d");n&&(n.font=o,n.textAlign="center",n.textBaseline="middle",n.fillStyle="#fff",a.forEach((e,t)=>{let r=Math.floor(t/i);n.fillText(e,t%i*60+30,100*r+50+3)}));let f=e.createTexture();return e.bindTexture(e.TEXTURE_2D,f),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,u),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),{texture:f,count:a.length,grid:[i,l]}},A=({colors:e=i,shape:t="horizon",characters:r=l,cellSize:c=18,density:s=.8,glyphOpacity:h=.85,glow:E=.2,depthOfField:A=0,flicker:F=.2,softness:_=.5,scale:M=1,flow:S=.5,speed:U=1,gradientOpacity:C=.9,grain:D=.08,variation:L=0,mouseInteraction:G=!0,scrambleRadius:P=.1,clickEffect:X="wave",intro:I=!0,lightMode:N=!1,fontFamily:O=u,dpr:k,className:q="",style:z,...B})=>{let H=(0,o.useRef)(null),V=(0,o.useRef)(null),$=(0,o.useRef)(null),W=(Array.isArray(e)&&e.length?e:i).slice(0,8),j={colors:W.length>1?W:[W[0],W[0]],shape:n[t]??0,characters:r||l,cellSize:x(c,6,64),density:x(s,0,1),glyphOpacity:x(h,0,1),glow:x(E,0,2),depthOfField:x(A,0,1),flicker:x(F,0,1),softness:x(_,0,1),scale:x(M,.4,2.5),flow:x(S,0,2),speed:Math.max(0,U),gradientOpacity:x(C,0,1),grain:x(D,0,.4),variation:Math.max(0,L),mouseInteraction:G,scrambleRadius:x(P,.02,.4),clickEffect:f[X]??1,intro:I,lightMode:N,fontFamily:O||u,dpr:k},K=(0,o.useRef)(j);return K.current=j,(0,o.useEffect)(()=>{let e=H.current,t=V.current,r=t?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!e||!t||!r)return;let a=r.getExtension("KHR_parallel_shader_compile"),o=T(r,m),i=T(r,d),l=T(r,p),u=T(r,v);if(!o||!i||!l||!u)return;let n=[o,i,l,u];if(!a&&!n.every(e=>y(r,e)))return void n.forEach(e=>r.deleteProgram(e.program));let f=r.createVertexArray(),c=R(r,2),s=R(r,1),h=R(r,1),E=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),A=new Map,F=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,_={width:1,height:1,ratio:1},M=new Float32Array(24),S=new Float32Array(16),U=[],C=new Float32Array(96),D=[],L={x:0,y:0,inside:!1},G=null,P="",X="",I=0,N=0,O=K.current.intro&&!F?0:1,k=0,q=0,z=0,B=0,W=!0,j=!1,Y=!a,J=()=>!a||n.every(e=>r.getProgramParameter(e.program,a.COMPLETION_STATUS_KHR)),Q=()=>{if(!r.isContextLost()){if(!Y&&!J())return void requestAnimationFrame(Q);n.forEach(e=>r.deleteProgram(e.program))}},Z=(e,t,a)=>{if(!G)return;let o=K.current,i=e.uniforms,l=o.cellSize*_.ratio,u=.6*l;r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,c.textures[0]),r.uniform1i(i.uField,0),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,c.textures[1]),r.uniform1i(i.uAux,1),r.activeTexture(r.TEXTURE2),r.bindTexture(r.TEXTURE_2D,G.texture),r.uniform1i(i.uAtlas,2),r.uniform2f(i.uResolution,t,a),r.uniform2f(i.uCell,u,l),r.uniform2f(i.uOffset,(t-Math.ceil(t/u)*u)/2,(a-Math.ceil(a/l)*l)/2),r.uniform2f(i.uAtlasGrid,G.grid[0],G.grid[1]),r.uniform1f(i.uCount,G.count),r.uniform1f(i.uDensity,o.density),r.uniform1f(i.uOpacity,o.glyphOpacity),r.uniform1f(i.uFlicker,F?0:o.flicker),r.uniform1f(i.uDepth,o.depthOfField),r.uniform1f(i.uGlyphTime,N),r.uniform1f(i.uSeedValue,o.variation),r.uniform1f(i.uLight,+!!o.lightMode)},ee=()=>{let e,a,n,m;if(!Y)return;let d=K.current,p=_.width/_.height;e=K.current,(a=`${e.fontFamily}|${e.characters}`)===P&&G||(P=a,G&&r.deleteTexture(G.texture),G=w(r,e.characters,e.fontFamily),document.fonts?.load?.(`300 64px ${e.fontFamily}`,e.characters).then(()=>{j||P!==a||(G&&r.deleteTexture(G.texture),G=w(r,e.characters,e.fontFamily),ee())},()=>{})),(m=(n=K.current).colors.join(","))!==X&&(X=m,n.colors.forEach((e,t)=>M.set((([e,t,r])=>{let a=g(e),o=g(t),i=g(r),l=Math.cbrt(.4122214708*a+.5363325363*o+.0514459929*i),u=Math.cbrt(.2119034982*a+.6806995451*o+.1073969566*i),n=Math.cbrt(.0883024619*a+.2817188376*o+.6299787005*i);return[.2104542553*l+.793617785*u-.0040720468*n,1.9779984951*l-2.428592205*u+.4505937099*n,.0259040371*l+.7827717662*u-.808675766*n]})((e=>{let t=String(e),r=A.get(t);if(r)return r;let a=[0,0,0];if(E){E.clearRect(0,0,1,1),E.fillStyle="#000000",E.fillStyle=t,E.fillRect(0,0,1,1);let[e,r,o]=E.getImageData(0,0,1,1).data;a=[e/255,r/255,o/255]}return A.set(t,a),a})(e)),3*t))),r.bindVertexArray(f),r.disable(r.BLEND),r.bindFramebuffer(r.FRAMEBUFFER,c.framebuffer),r.drawBuffers([r.COLOR_ATTACHMENT0,r.COLOR_ATTACHMENT1]),r.viewport(0,0,c.width,c.height),r.useProgram(o.program);let v=o.uniforms;r.uniform1f(v.uAspect,p),r.uniform1f(v.uTime,I),r.uniform1i(v.uShape,d.shape),r.uniform3fv(v.uRamp,M),r.uniform1i(v.uCount,d.colors.length),r.uniform1f(v.uScale,d.scale),r.uniform1f(v.uSoftness,d.softness),r.uniform1f(v.uFlow,d.flow),r.uniform2f(v.uSeed,3.17*d.variation,1.91*d.variation),r.uniform4fv(v.uTrail,C),r.uniform1f(v.uRadius,d.scrambleRadius),r.uniform4fv(v.uClicks,S),r.uniform1i(v.uClickEffect,d.clickEffect),r.uniform1f(v.uIntro,O),r.uniform1f(v.uFrame,k),r.drawArrays(r.TRIANGLES,0,3);let x=d.glow>.001;x&&(r.bindFramebuffer(r.FRAMEBUFFER,s.framebuffer),r.drawBuffers([r.COLOR_ATTACHMENT0]),r.viewport(0,0,s.width,s.height),r.useProgram(i.program),Z(i,t.width,t.height),r.uniform1f(i.uniforms.uDownscale,t.width/s.width),r.drawArrays(r.TRIANGLES,0,3),r.useProgram(l.program),r.activeTexture(r.TEXTURE0),r.uniform1i(l.uniforms.uSource,0),r.bindFramebuffer(r.FRAMEBUFFER,h.framebuffer),r.bindTexture(r.TEXTURE_2D,s.textures[0]),r.uniform2f(l.uniforms.uStep,1/s.width,0),r.drawArrays(r.TRIANGLES,0,3),r.bindFramebuffer(r.FRAMEBUFFER,s.framebuffer),r.bindTexture(r.TEXTURE_2D,h.textures[0]),r.uniform2f(l.uniforms.uStep,0,1/s.height),r.drawArrays(r.TRIANGLES,0,3)),r.bindFramebuffer(r.FRAMEBUFFER,null),r.viewport(0,0,t.width,t.height),r.useProgram(u.program),Z(u,t.width,t.height);let T=u.uniforms;r.activeTexture(r.TEXTURE3),r.bindTexture(r.TEXTURE_2D,s.textures[0]),r.uniform1i(T.uHalo,3),r.uniform1f(T.uGlow,x?d.glow:0),r.uniform1f(T.uGradient,d.gradientOpacity),r.uniform1f(T.uGrain,d.grain),r.uniform1f(T.uFrame,k),r.drawArrays(r.TRIANGLES,0,3)},et=()=>{let a=K.current;_.width=Math.max(1,e.clientWidth),_.height=Math.max(1,e.clientHeight),_.ratio=Math.min(a.dpr||window.devicePixelRatio||1,2,Math.sqrt(48e4/(_.width*_.height))),t.width=Math.max(1,Math.round(_.width*_.ratio)),t.height=Math.max(1,Math.round(_.height*_.ratio)),b(r,c,Math.max(1,Math.round(t.width/2)),Math.max(1,Math.round(t.height/2)));let o=Math.max(1,Math.round(t.width/4)),i=Math.max(1,Math.round(t.height/4));b(r,s,o,i),b(r,h,o,i),ee(),ea()},er=e=>{if(z=0,j||!W||document.hidden)return;if(!Y){if(!r.isContextLost()&&!J()){z=requestAnimationFrame(er);return}if(!n.every(e=>y(r,e)))return void ec();Y=!0}let t=K.current;if(B&&e-B<1e3/30-1){z=requestAnimationFrame(er);return}let a=B?x((e-B)/1e3,.001,.05):1/60;B=e,F||(I+=a*t.speed*.5,N+=a*Math.max(t.speed,.15)),O<1&&(O=Math.min(1,O+a/2.4)),q+=a,!F&&q>1/24&&(q=0,k=(k+1)%97),(e=>{for(D.forEach(t=>{t.age+=e});D.length&&D[D.length-1].age>.7;)D.pop();for(let e=0;e<24;e++){let t=D[e];if(!t){C[4*e+2]=0;continue}let r=1-t.age/.7;C.set([t.x,t.y,r*r,0],4*e)}for(U.forEach(t=>{t.age+=e});U.length&&U[U.length-1].age>1.2;)U.pop();for(let e=0;e<4;e++){let t=U[e];if(!t){S[4*e+3]=0;continue}let r=t.age/1.2,a=Math.min(1,t.age/.08)*(1-r)*(1-r);S.set([t.x,t.y,t.age,a],4*e)}})(a),ee(),!F||O<1||U.length>0||D.length>0?z=requestAnimationFrame(er):B=0};function ea(){z||j||!W||document.hidden||(z=requestAnimationFrame(er))}let eo=t=>{let r=e.getBoundingClientRect(),a=(t.clientX-r.left)/Math.max(1,r.width),o=1-(t.clientY-r.top)/Math.max(1,r.height),i=r.width/Math.max(1,r.height);L.inside=a>=0&&a<=1&&o>=0&&o<=1,L.x=(a-.5)*i,L.y=o-.5},ei=e=>{if(!W||!K.current.mouseInteraction||F||(eo(e),!L.inside))return;let t=D[0],r=t?Math.hypot(L.x-t.x,L.y-t.y):1/0;if(!(r<.015)){if(t&&t.age<.1){let e=Math.min(6,Math.floor(r/.03));for(let r=1;r<=e;r++){let a=r/(e+1);D.unshift({x:t.x+(L.x-t.x)*a,y:t.y+(L.y-t.y)*a,age:0})}}D.unshift({x:L.x,y:L.y,age:0}),D.length=Math.min(D.length,24),ea()}},el=e=>{let t=K.current;!W||!t.clickEffect||F||(eo(e),L.inside&&(U.unshift({x:L.x,y:L.y,age:0}),U.length>4&&U.pop(),ea()))},eu=()=>{B=0,ea()},en=new ResizeObserver(et);en.observe(e);let ef=new IntersectionObserver(e=>{(W=e.some(e=>e.isIntersecting))&&(B=0,ea())});ef.observe(e),window.addEventListener("pointermove",ei,{passive:!0}),window.addEventListener("pointerdown",el,{passive:!0}),document.addEventListener("visibilitychange",eu),et(),$.current=ea;let ec=()=>{j||(j=!0,cancelAnimationFrame(z),$.current=null,en.disconnect(),ef.disconnect(),window.removeEventListener("pointermove",ei),window.removeEventListener("pointerdown",el),document.removeEventListener("visibilitychange",eu),[c,s,h].forEach(e=>{e.textures.forEach(e=>r.deleteTexture(e)),r.deleteFramebuffer(e.framebuffer)}),G&&r.deleteTexture(G.texture),r.deleteVertexArray(f),t.isConnected?Q():(n.forEach(e=>r.deleteProgram(e.program)),r.getExtension("WEBGL_lose_context")?.loseContext()))};return ec},[]),(0,o.useEffect)(()=>{$.current?.()}),(0,a.jsx)("div",{ref:H,className:["relative h-full w-full overflow-hidden",q].filter(Boolean).join(" "),style:z,...B,children:(0,a.jsx)("canvas",{ref:V,className:"absolute inset-0 block h-full w-full","aria-hidden":"true"})})}}}]);