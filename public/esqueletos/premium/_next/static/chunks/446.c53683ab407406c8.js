"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[446],{8446:(e,t,i)=>{i.r(t),i.d(t,{default:()=>g});var o=i(3180),r=i(4592);let l={glitch:.7,degauss:1.6},a={blocks:0,dots:1,characters:2},n={none:0,glitch:1,degauss:2},u=[[".###.","#..##","#.#.#","##..#",".###."],["..#..",".##..","..#..","..#..",".###."],["####.","....#",".###.","#....","#####"],["####.","....#",".###.","....#","####."],["#..#.","#..#.","#####","...#.","...#."],["#####","#....","####.","....#","####."],[".###.","#....","####.","#...#",".###."],["#####","....#","...#.","..#..","..#.."],[".###.","#...#",".###.","#...#",".###."],[".###.","#...#",".####","....#",".###."],[".###.","#...#","#####","#...#","#...#"],["####.","#...#","####.","#...#","####."],[".####","#....","#....","#....",".####"],["####.","#...#","#...#","#...#","####."],["#####","#....","####.","#....","#####"],["#####","#....","####.","#....","#...."],[".....","..#..",".###.","..#..","....."],[".....",".....",".###.",".....","....."],[".#...","..#..","...#.","..#..",".#..."],["....#","...#.","..#..",".#...","#...."],[".....","#.#.#",".###.","#.#.#","....."],[".....","#####",".....","#####","....."],[".....",".....",".....",".....","#####"]].map(e=>e.reduce((e,t,i)=>{let o=e;for(let e=0;e<5;e++)"#"===t[e]&&(o+=2**(5*i+e));return o},0)),c=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,f=`
float time;

float noise(vec2 p) {
  return sin(p.x * 10.0) * sin(p.y * (3.0 + sin(time * 0.090909))) + 0.2;
}

mat2 rotate(float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return mat2(c, -s, s, c);
}

float fbm(vec2 p) {
  p *= 1.1;
  float f = 0.0;
  float amp = 0.5 * uNoiseAmp;
  mat2 modify0 = rotate(time * 0.02);
  f += amp * noise(p);
  p = modify0 * p * 2.0;
  amp *= 0.454545;
  mat2 modify1 = rotate(time * 0.02);
  f += amp * noise(p);
  p = modify1 * p * 2.0;
  amp *= 0.454545;
  f += amp * noise(p);
  return f;
}

float pattern(vec2 p) {
  vec2 offset1 = vec2(1.0);
  vec2 offset0 = vec2(0.0);
  mat2 rot01 = rotate(0.1 * time);
  mat2 rot1 = rotate(0.1);
  vec2 q = vec2(fbm(p + offset1), fbm(rot01 * p + offset1));
  vec2 r = vec2(fbm(rot1 * q + offset0), fbm(q + offset0));
  return fbm(p + r);
}
`,s=`#version 300 es
precision highp float;
precision highp int;

uniform float iTime;
uniform vec2 uGridMul;
uniform float uNoiseAmp;
uniform float uScale;
uniform vec2 uMouse;
uniform float uMouseStrength;
uniform float uUseMouse;
uniform float uPageLoadProgress;
uniform float uUsePageLoadAnimation;
uniform ivec2 uOrigin;
uniform sampler2D uPrev0;
uniform sampler2D uPrev1;
uniform float uDecay;
uniform float uFresh;
uniform float uHover;

layout(location = 0) out vec4 outRings;
layout(location = 1) out vec4 outExtra;
${f}
void main() {
  time = iTime * 0.333333;
  ivec2 texel = ivec2(gl_FragCoord.xy);
  vec2 grid = uGridMul * 15.0;
  vec2 s = vec2(texel + uOrigin) / grid;
  float intensity = pattern(s * 0.1) * 1.3 - 0.03;
  float lift = 0.0;
  float strike = 0.0;

  if (uUseMouse > 0.5) {
    vec2 mouseWorld = uMouse * uScale;
    float distToMouse = distance(s, mouseWorld);
    float mouseInfluence = exp(-distToMouse * 8.0) * uMouseStrength * 10.0;
    intensity += mouseInfluence;
    float ripple = sin(distToMouse * 20.0 - iTime * 5.0) * 0.1 * mouseInfluence;
    intensity += ripple;
    lift = mouseInfluence;
  }

  if (uUsePageLoadAnimation > 0.5) {
    float cellRandom = fract(sin(dot(s, vec2(12.9898, 78.233))) * 43758.5453);
    float cellDelay = cellRandom * 0.8;
    float cellProgress = clamp((uPageLoadProgress - cellDelay) / 0.2, 0.0, 1.0);
    float fadeAlpha = smoothstep(0.0, 1.0, cellProgress);
    intensity *= fadeAlpha;
    strike = sin(3.14159265 * cellProgress) * step(0.1, intensity);
  }

  vec4 on0 = step(vec4(0.1), intensity - vec4(0.0, 1.0, 2.0, 4.0) * 0.0625);
  vec2 on1 = step(vec2(0.1), intensity - vec2(5.0, 8.0) * 0.0625);
  float level = clamp((intensity - 0.1) / 0.6, 0.0, 1.0);
  float heat = max(clamp(lift / 3.0, 0.0, 1.0) * uHover, strike);

  vec4 prev0 = texelFetch(uPrev0, texel, 0) * (1.0 - uFresh);
  vec4 prev1 = texelFetch(uPrev1, texel, 0) * (1.0 - uFresh);
  vec4 fade0 = max(prev0 * uDecay - 1.0 / 255.0, 0.0);
  vec4 fade1 = max(prev1 * uDecay - 1.0 / 255.0, 0.0);

  outRings = max(on0, fade0);
  outExtra = vec4(max(on1, fade1.xy), max(level, fade1.z), max(heat, fade1.w));
}`,m=`const uint FONT[${u.length}] = uint[${u.length}](${u.map(e=>`${e}u`).join(", ")});`,d=`#version 300 es
precision highp float;
precision highp int;

uniform float iTime;
uniform vec3 iResolution;
uniform float uScale;
uniform vec2 uGridMul;
uniform float uDigitSize;
uniform float uScanlineIntensity;
uniform float uGlitchAmount;
uniform float uFlickerAmount;
uniform float uChromaticAberration;
uniform float uDither;
uniform float uCurvature;
uniform vec3 uTint;
uniform float uBrightness;
uniform float uLightMode;
uniform sampler2D uRings0;
uniform sampler2D uRings1;
uniform ivec2 uOrigin;
uniform ivec2 uCellCount;
uniform int uGlyphs;
uniform float uGlow;
uniform float uScramble;
uniform float uMouseGlow;
uniform float uVignette;
uniform vec4 uClicks[4];
uniform int uClickMode;
uniform float uClickSeconds;
uniform float uClock;

out vec4 outColor;

${m}

float time;
float clickTear;
float clickSplit;
float pixelHeat;

float hash21(vec2 p) {
  p = fract(p * 234.56);
  p += dot(p, p + 34.56);
  return fract(p.x * p.y);
}

float hashCell(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

ivec2 cellTexel(vec2 cell) {
  return clamp(ivec2(cell) - uOrigin, ivec2(0), uCellCount - 1);
}

float ringValue(float n, vec4 r0, vec4 r1) {
  if (n < 0.5) return r0.x;
  if (n < 1.5) return r0.y;
  if (n < 2.5) return r0.z;
  if (n < 4.5) return r0.w;
  if (n < 5.5) return r1.x;
  return r1.y;
}

float digit(vec2 p) {
  vec2 grid = uGridMul * 15.0;
  vec2 cell = floor(p * grid);
  ivec2 texel = cellTexel(cell);
  vec4 r0 = texelFetch(uRings0, texel, 0);
  vec4 r1 = texelFetch(uRings1, texel, 0);
  float boost = 1.0 + r1.w * uMouseGlow * 1.3;
  pixelHeat = max(pixelHeat, r1.w);
  p = fract(p * grid);
  p *= uDigitSize;

  float px5 = p.x * 5.0;
  float py5 = (1.0 - p.y) * 5.0;
  float x = fract(px5);
  float y = fract(py5);
  float i = floor(py5) - 2.0;
  float j = floor(px5) - 2.0;
  float inside = step(0.0, p.x) * step(p.x, 1.0) * step(0.0, p.y) * step(p.y, 1.0);

  if (uGlyphs == 2) {
    float rate = 1.2 + r1.w * uScramble * 18.0;
    float phase = hashCell(cell * 1.37 + 4.1);
    float epoch = floor(iTime * rate + phase * 7.0);
    float pick = hashCell(cell + vec2(epoch * 0.731, epoch * 1.913));
    uint glyph = FONT[int(min(pick * float(FONT.length()), float(FONT.length()) - 1.0))];
    int bit = int(i + 2.0) * 5 + int(j + 2.0);
    float lit = float((glyph >> uint(clamp(bit, 0, 24))) & 1u);
    float glow = max(r0.x, r1.z);
    float shade = 0.35 + 0.65 * r1.z;
    return inside * lit * glow * shade * boost * (0.2 + y * 0.8) * (0.75 + x * 0.25);
  }

  float n = i * i + j * j;
  float on = ringValue(n, r0, r1);
  if (uGlyphs == 1) {
    vec2 d = vec2(x, y) - 0.5;
    float radius = 0.36 + 0.06 * on;
    float edge = fwidth(px5) * 0.75;
    float dot = 1.0 - smoothstep(radius - edge, radius + edge, length(d));
    return inside * on * dot * boost * (0.55 + 0.45 * (1.0 - length(d) / 0.5));
  }
  float brightness = on * (0.2 + y * 0.8) * (0.75 + x * 0.25);
  return inside * brightness * boost;
}

float onOff(float a, float b, float c) {
  return step(c, sin(iTime + a * cos(iTime * b))) * uFlickerAmount;
}

float displace(vec2 look) {
  float y = look.y - mod(iTime * 0.25, 1.0);
  float window = 1.0 / (1.0 + 50.0 * y * y);
  return sin(look.y * 20.0 + iTime) * 0.0125 * onOff(4.0, 2.0, 0.8) * (1.0 + cos(iTime * 60.0)) * window;
}

vec2 getLight(vec2 p) {
  float bar = step(mod(p.y + time * 20.0, 1.0), 0.2) * 0.4 + 1.0;
  bar *= uScanlineIntensity;

  float displacement = displace(p);
  p.x += displacement;

  if (uGlitchAmount != 1.0) {
    float extra = displacement * (uGlitchAmount - 1.0);
    p.x += extra;
  }

  p.x += clickTear;

  float middle = digit(p);

  const float off = 0.002;
  float sum = digit(p + vec2(-off, -off)) + digit(p + vec2(0.0, -off)) + digit(p + vec2(off, -off)) +
              digit(p + vec2(-off, 0.0)) + digit(p + vec2(0.0, 0.0)) + digit(p + vec2(off, 0.0)) +
              digit(p + vec2(-off, off)) + digit(p + vec2(0.0, off)) + digit(p + vec2(off, off));

  return vec2(0.9 * middle, sum * 0.1 * bar);
}

float glowAt(vec2 p) {
  vec2 grid = uGridMul * 15.0;
  vec2 cell = floor(p * grid);
  vec2 cellPx = iResolution.xy / (uScale * grid);
  float sigma = 0.5 * min(cellPx.x, cellPx.y);
  float center = 0.5 * min(1.0, 1.0 / max(uDigitSize, 0.001));
  float total = 0.0;
  for (int oy = -1; oy <= 1; oy++) {
    for (int ox = -1; ox <= 1; ox++) {
      vec2 c = cell + vec2(float(ox), float(oy));
      ivec2 texel = cellTexel(c);
      vec4 r0 = texelFetch(uRings0, texel, 0);
      vec4 r1 = texelFetch(uRings1, texel, 0);
      float emission = uGlyphs == 2
        ? max(r0.x, r1.z) * (0.35 + 0.65 * r1.z) * 0.45
        : (r0.x + 4.0 * (r0.y + r0.z + r0.w + r1.y) + 8.0 * r1.x) / 25.0;
      emission *= 1.0 + r1.w * uMouseGlow * 1.6;
      vec2 d = (p - (c + center) / grid) * iResolution.xy / uScale;
      total += emission * exp(-dot(d, d) / (2.0 * sigma * sigma));
    }
  }
  return total;
}

vec2 barrel(vec2 uv) {
  vec2 c = uv * 2.0 - 1.0;
  float r2 = dot(c, c);
  c *= 1.0 + uCurvature * r2;
  return c * 0.5 + 0.5;
}

void main() {
  time = iTime * 0.333333;
  vec2 uv = gl_FragCoord.xy / iResolution.xy;

  if (uCurvature != 0.0) {
    uv = barrel(uv);
  }

  clickTear = 0.0;
  clickSplit = 0.0;
  if (uClickMode > 0) {
    for (int k = 0; k < 4; k++) {
      vec4 click = uClicks[k];
      if (click.w <= 0.0) continue;
      float age = uClock - click.z;
      if (age < 0.0 || age > uClickSeconds) continue;
      float life = age / uClickSeconds;
      float envelope = (1.0 - life) * (1.0 - life);
      if (uClickMode == 1) {
        float tick = floor(age * 30.0);
        float bands = 14.0 + 26.0 * hashCell(vec2(click.z, tick * 0.37));
        float row = floor(uv.y * bands);
        float pickRow = hashCell(vec2(row + tick * 7.0, click.z * 17.0));
        float torn = step(0.42, pickRow);
        float reach = exp(-abs(uv.y - click.y) * 2.5);
        float shift = (hashCell(vec2(row * 1.7 + tick, click.z)) - 0.5) * 0.22;
        clickTear += shift * torn * envelope * reach;
        clickSplit = max(clickSplit, envelope * reach * (0.4 + 0.6 * torn));
      } else {
        vec2 aspect = vec2(iResolution.x / iResolution.y, 1.0);
        vec2 delta = (uv - click.xy) * aspect;
        float dist = length(delta);
        float front = age * 1.6;
        float band = exp(-pow((dist - front) / 0.18, 2.0));
        float wave = sin((dist - front) * 40.0) * band;
        uv += delta / aspect * wave * 0.05 * envelope;
        clickSplit = max(clickSplit, envelope * band);
      }
    }
  }

  vec2 p = uv * uScale;
  pixelHeat = 0.0;
  vec2 lightG = getLight(p);
  float heat = pixelHeat;
  vec2 lightR = lightG;
  vec2 lightB = lightG;

  float split = uChromaticAberration + clickSplit * 6.0;
  if (split != 0.0) {
    vec2 ca = vec2(split) / iResolution.xy;
    lightR = getLight(p + ca);
    lightB = getLight(p - ca);
  }

  if (uGlow > 0.0) {
    float bloom = uGlow * 0.2 * glowAt(p);
    lightR.y += bloom;
    lightG.y += bloom;
    lightB.y += bloom;
  }

  vec3 core = vec3(lightR.x, lightG.x, lightB.x);
  vec3 halo = vec3(lightR.y, lightG.y, lightB.y);
  vec3 raw = core + halo;

  vec3 luma = vec3(0.2126, 0.7152, 0.0722);
  float peak = max(uTint.r, max(uTint.g, uTint.b));
  float phosphor = clamp(uGlow, 0.0, 1.0);
  vec3 vividTint = clamp(mix(vec3(dot(uTint, luma)), uTint, 1.0 + 0.8 * phosphor), 0.0, 1.0);
  vec3 coreTint = mix(uTint, vec3(peak), phosphor * 0.45 * smoothstep(0.45, 0.9, core));
  vec3 col = core * coreTint + halo * vividTint;
  col += (vec3(1.0) - uTint) * min(raw, vec3(1.0)) * heat * uMouseGlow * 0.6;
  col *= uBrightness;

  if (uVignette > 0.0) {
    float edge = 0.04 + 0.22 * uVignette;
    vec2 fade = smoothstep(vec2(0.0), vec2(edge), uv) * smoothstep(vec2(0.0), vec2(edge), 1.0 - uv);
    float mask = fade.x * fade.y;
    mask = mask * mask * (3.0 - 2.0 * mask);
    float keep = mix(1.0, mask, clamp(uVignette * 1.5, 0.0, 1.0));
    col *= keep;
    core *= keep;
    halo *= keep;
  }

  if (uLightMode > 0.5) {
    vec3 luma = vec3(0.2126, 0.7152, 0.0722);
    float lum = dot(uTint, luma);
    float peak = max(uTint.r, max(uTint.g, uTint.b));
    vec3 hue = uTint / max(peak, 0.0001);
    vec3 vivid = clamp(mix(vec3(dot(hue, luma)), hue, 1.6), 0.0, 1.0);
    vivid = clamp(vivid * (0.3 / max(dot(vivid, luma), 0.0001)), 0.0, 1.0);
    vec3 ink = mix(uTint, vivid, smoothstep(0.3, 0.6, lum));
    vec3 cover = (core * 1.15 + halo * 0.4) * uBrightness * (1.0 + heat * uMouseGlow * 0.4);
    if (uDither > 0.0) cover += (hash21(gl_FragCoord.xy) - 0.5) * (uDither * 0.003922);
    cover = clamp(cover, 0.0, 0.94);
    float alpha = max(cover.r, max(cover.g, cover.b));
    outColor = vec4(alpha - cover * (1.0 - ink), alpha);
    return;
  }

  if (uDither > 0.0) {
    float rnd = hash21(gl_FragCoord.xy);
    col += (rnd - 0.5) * (uDither * 0.003922);
  }

  col = clamp(col, 0.0, 1.0);
  outColor = vec4(col, max(col.r, max(col.g, col.b)));
}`,h=(e,t,i)=>Math.min(i,Math.max(t,e)),p=(e,t,i)=>{let o=e.createShader(t);return o?(e.shaderSource(o,i),e.compileShader(o),e.getShaderParameter(o,e.COMPILE_STATUS))?o:(e.deleteShader(o),null):null},v=(e,t)=>{let i=p(e,e.VERTEX_SHADER,c),o=p(e,e.FRAGMENT_SHADER,t),r=e.createProgram();if(!i||!o||!r)return null;if(e.attachShader(r,i),e.attachShader(r,o),e.linkProgram(r),e.deleteShader(i),e.deleteShader(o),!e.getProgramParameter(r,e.LINK_STATUS))return e.deleteProgram(r),null;let l={},a=e.getProgramParameter(r,e.ACTIVE_UNIFORMS);for(let t=0;t<a;t++){let i=e.getActiveUniform(r,t);if(!i)continue;let o=i.name.replace(/\[0\]$/,"");l[o]=e.getUniformLocation(r,o)}return{program:r,uniforms:l}};function g({scale:e=1,gridMul:t=[2,1],digitSize:i=1.5,timeScale:u=.3,pause:c=!1,scanlineIntensity:f=.3,glitchAmount:m=1,flickerAmount:p=1,noiseAmp:x=1,chromaticAberration:T=0,dither:y=0,curvature:E=.2,tint:R="#ffffff",mouseReact:b=!0,mouseStrength:k=.2,pageLoadAnimation:M=!0,brightness:w=1,glyphs:A="blocks",glow:S=.5,persistence:C=.5,scramble:F=.5,mouseGlow:_=.6,vignette:G=.25,clickEffect:D="glitch",variation:P,lightMode:U=!1,dpr:L,className:N="",style:B,...O}){let X=(0,r.useRef)(null),I=(0,r.useRef)(null),z=(0,r.useRef)(null),V={scale:Math.max(.05,e),gridX:Math.max(.1,(t?.[0]??2)*15),gridY:Math.max(.1,(t?.[1]??1)*15),digitSize:i,timeScale:u,pause:c,scanlineIntensity:f,glitchAmount:m,flickerAmount:p,noiseAmp:x,chromaticAberration:T,dither:"boolean"==typeof y?+!!y:y,curvature:E,tint:R,mouseReact:b,mouseStrength:k,pageLoadAnimation:M,brightness:w,glyphs:a[A]??0,glow:h(S,0,3),persistence:h(C,0,1),scramble:h(F,0,1),mouseGlow:h(_,0,1),vignette:h(G,0,1),clickEffect:n[D]??0,clickSeconds:l[D]??1,variation:P,lightMode:U,dpr:L},H=(0,r.useRef)(V);return H.current=V,(0,r.useEffect)(()=>{let e=X.current,t=I.current,i=t?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!e||!t||!i)return;let o=v(i,s),r=v(i,d);if(!o||!r)return;let l=o.uniforms,a=r.uniforms,n=i.createVertexArray(),u=()=>{let e=i.createTexture();return i.bindTexture(i.TEXTURE_2D,e),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,i.NEAREST),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),i.texImage2D(i.TEXTURE_2D,0,i.RGBA8,1,1,0,i.RGBA,i.UNSIGNED_BYTE,null),e},c=[0,1].map(()=>{let e=u(),t=u(),o=i.createFramebuffer();return i.bindFramebuffer(i.FRAMEBUFFER,o),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,e,0),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT1,i.TEXTURE_2D,t,0),{rings:e,extra:t,framebuffer:o}});i.bindFramebuffer(i.FRAMEBUFFER,null);let f=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,m={width:1,height:1,ratio:1,columns:1},p={x:0,y:0,w:1,h:1,key:""},g={x:.5,y:.5,inside:!1},x={x:.5,y:.5},T=new Float32Array(16),y=0,E=0,R=0,b=0,k=!0,M=H.current.variation,w=("number"==typeof M?10*M:100*Math.random())*H.current.timeScale,A=H.current.pageLoadAnimation&&!f?0:1,S=0,C=0,F=!0,_=0,G=e=>{let t=1+2*Math.max(0,e.curvature),o=.5-.5*t,r=.5+.5*t,l=.06*Math.max(1,Math.abs(e.glitchAmount))*Math.max(1,Math.abs(e.flickerAmount))+.2,a=e.gridX*m.columns,n=Math.floor((o*e.scale-l)*a)-2,u=Math.floor((r*e.scale+l)*a)+2,f=Math.floor((o*e.scale-l)*e.gridY)-2,s=Math.floor((r*e.scale+l)*e.gridY)+2,d=`${n}:${u}:${f}:${s}`;if(d!==p.key){for(let e of(p.key=d,p.x=n,p.y=f,p.w=Math.max(1,Math.min(4096,u-n+1)),p.h=Math.max(1,Math.min(4096,s-f+1)),c))for(let t of[e.rings,e.extra])i.bindTexture(i.TEXTURE_2D,t),i.texImage2D(i.TEXTURE_2D,0,i.RGBA8,p.w,p.h,0,i.RGBA,i.UNSIGNED_BYTE,null);k=!0}},D=(e,t)=>{let r=c[b],a=c[1-b];i.bindFramebuffer(i.FRAMEBUFFER,a.framebuffer),i.drawBuffers([i.COLOR_ATTACHMENT0,i.COLOR_ATTACHMENT1]),i.viewport(0,0,p.w,p.h),i.disable(i.BLEND),i.useProgram(o.program),i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,r.rings),i.activeTexture(i.TEXTURE1),i.bindTexture(i.TEXTURE_2D,r.extra),i.uniform1i(l.uPrev0,0),i.uniform1i(l.uPrev1,1),i.uniform1f(l.iTime,w),i.uniform2f(l.uGridMul,e.gridX*m.columns/15,e.gridY/15),i.uniform1f(l.uNoiseAmp,e.noiseAmp),i.uniform1f(l.uScale,e.scale),i.uniform2f(l.uMouse,x.x,x.y),i.uniform1f(l.uMouseStrength,e.mouseStrength),i.uniform1f(l.uUseMouse,+!!e.mouseReact),i.uniform1f(l.uPageLoadProgress,A),i.uniform1f(l.uUsePageLoadAnimation,+!!e.pageLoadAnimation),i.uniform2i(l.uOrigin,p.x,p.y),i.uniform1f(l.uDecay,t),i.uniform1f(l.uFresh,+!!k),i.uniform1f(l.uHover,R),i.bindVertexArray(n),i.drawArrays(i.TRIANGLES,0,3),i.bindFramebuffer(i.FRAMEBUFFER,null),b=1-b,k=!1},P=()=>{let e,o,l=H.current,u=c[b];i.viewport(0,0,t.width,t.height),i.clearColor(0,0,0,0),i.clear(i.COLOR_BUFFER_BIT),i.useProgram(r.program),i.activeTexture(i.TEXTURE0),i.bindTexture(i.TEXTURE_2D,u.rings),i.activeTexture(i.TEXTURE1),i.bindTexture(i.TEXTURE_2D,u.extra),i.uniform1i(a.uRings0,0),i.uniform1i(a.uRings1,1),i.uniform1f(a.iTime,w),i.uniform3f(a.iResolution,t.width,t.height,t.width/t.height),i.uniform1f(a.uScale,l.scale),i.uniform2f(a.uGridMul,l.gridX*m.columns/15,l.gridY/15),i.uniform1f(a.uDigitSize,l.digitSize),i.uniform1f(a.uScanlineIntensity,l.scanlineIntensity),i.uniform1f(a.uGlitchAmount,f?0:l.glitchAmount),i.uniform1f(a.uFlickerAmount,f?0:l.flickerAmount),i.uniform1f(a.uChromaticAberration,l.chromaticAberration),i.uniform1f(a.uDither,l.dither),i.uniform1f(a.uCurvature,l.curvature),i.uniform3fv(a.uTint,((3===(e=String(l.tint||"#ffffff").replace("#","").trim()).length||4===e.length)&&(e=e.slice(0,3).split("").map(e=>e+e).join("")),Number.isNaN(o=parseInt(e.slice(0,6),16))?[1,1,1]:[(o>>16&255)/255,(o>>8&255)/255,(255&o)/255])),i.uniform1f(a.uBrightness,l.brightness),i.uniform1f(a.uLightMode,+!!l.lightMode),i.uniform2i(a.uOrigin,p.x,p.y),i.uniform2i(a.uCellCount,p.w,p.h),i.uniform1i(a.uGlyphs,l.glyphs),i.uniform1f(a.uGlow,l.glow),i.uniform1f(a.uScramble,l.scramble),i.uniform1f(a.uMouseGlow,l.mouseGlow),i.uniform1f(a.uVignette,l.vignette),i.uniform4fv(a.uClicks,T),i.uniform1i(a.uClickMode,l.clickEffect),i.uniform1f(a.uClickSeconds,l.clickSeconds),i.uniform1f(a.uClock,E),i.bindVertexArray(n),i.drawArrays(i.TRIANGLES,0,3),i.bindVertexArray(null)},U=()=>{let i=H.current;m.width=Math.max(1,e.clientWidth),m.height=Math.max(1,e.clientHeight),m.ratio=Math.min(i.dpr||window.devicePixelRatio||1,2),m.columns=Math.min(1,m.width/m.height/1.5),t.width=Math.max(1,Math.round(m.width*m.ratio)),t.height=Math.max(1,Math.round(m.height*m.ratio)),G(i),D(i,0),P(),N()},L=e=>{if(S=0,!F||document.hidden)return;let t=H.current,i=C?h((e-C)/1e3,.001,.05):1/60;C=e,E+=i,t.pause||f||(w+=i*t.timeScale);let o=g.inside?g.x:.5,r=g.inside?g.y:.5,l=1-Math.exp(-i/(g.inside?.19988:.6));x.x+=(o-x.x)*l,x.y+=(r-x.y)*l,R+=(!!g.inside-R)*(1-Math.exp(-i/.35));for(let e=0;e<4;e++)T[4*e+3]>0&&E-T[4*e+2]>t.clickSeconds&&(T[4*e+3]=0);G(t);let a=t.persistence>0?Math.exp(-i/(.08+1.4*t.persistence)):0;D(t,a),P(),A<1&&(A=Math.min(1,A+i/2));let n=!(t.pause||f)||A<1;n=(n=n||Math.abs(o-x.x)+Math.abs(r-x.y)>1e-4)||Math.abs(!!g.inside-R)>.001;for(let e=0;e<4;e++)n=n||T[4*e+3]>0;(_=n?0:_+i)<2.5&&(S=requestAnimationFrame(L))};function N(){_=0,S||!F||document.hidden||(C=0,S=requestAnimationFrame(L))}let B=t=>{let i=e.getBoundingClientRect(),o=(t.clientX-i.left)/Math.max(i.width,1),r=1-(t.clientY-i.top)/Math.max(i.height,1);return{x:o,y:r,inside:o>=0&&o<=1&&r>=0&&r<=1}},O=e=>{let{x:t,y:i,inside:o}=B(e),r=g.inside;g.inside=o,o&&(g.x=t,g.y=i),(o||r)&&N()},V=e=>{let t=H.current,{x:i,y:o,inside:r}=B(e);if(!r||f||!t.clickEffect)return;let l=4*y;T[l]=i,T[l+1]=o,T[l+2]=E,T[l+3]=1,y=(y+1)%4,N()},q=()=>{g.inside=!1,N()},$=()=>N(),j=new ResizeObserver(U);j.observe(e);let Y=new IntersectionObserver(e=>{(F=e.some(e=>e.isIntersecting))&&N()});return Y.observe(e),window.addEventListener("pointermove",O,{passive:!0}),window.addEventListener("pointerdown",V,{passive:!0}),document.documentElement.addEventListener("pointerleave",q),document.addEventListener("visibilitychange",$),U(),z.current=N,()=>{for(let e of(cancelAnimationFrame(S),z.current=null,j.disconnect(),Y.disconnect(),window.removeEventListener("pointermove",O),window.removeEventListener("pointerdown",V),document.documentElement.removeEventListener("pointerleave",q),document.removeEventListener("visibilitychange",$),c))i.deleteTexture(e.rings),i.deleteTexture(e.extra),i.deleteFramebuffer(e.framebuffer);i.deleteVertexArray(n),i.deleteProgram(o.program),i.deleteProgram(r.program),t.isConnected||i.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,r.useEffect)(()=>{z.current?.()}),(0,o.jsx)("div",{ref:X,className:["relative h-full w-full overflow-hidden",N].filter(Boolean).join(" "),style:B,...O,children:(0,o.jsx)("canvas",{ref:I,className:"absolute inset-0 block h-full w-full","aria-hidden":"true"})})}}}]);