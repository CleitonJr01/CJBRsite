"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[841],{841:(e,t,o)=>{o.r(t),o.d(t,{default:()=>M});var a=o(3180),r=o(4592);let i={square:0,circle:1,triangle:2,diamond:3,cross:4,ring:5},l={none:0,grow:1,reveal:2},n=(e,t)=>(Math.floor(e)/2+Math.floor(t)*Math.floor(t)*.75)%1,f=Array.from({length:64},(e,t)=>{let o,a;return((.25*n((o=t%8)/4,(a=Math.floor(t/8))/4)+n(o/2,a/2))*.25+n(o,a)).toFixed(6)}).join(", "),u=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,c=`
const float RANGE_MIN = -6.0;
const float RANGE_MAX = 10.0;

vec2 pack16(float value) {
  float x = floor(clamp((value - RANGE_MIN) / (RANGE_MAX - RANGE_MIN), 0.0, 1.0) * 65535.0 + 0.5);
  float hi = floor(x / 256.0);
  return vec2(hi, x - hi * 256.0) / 255.0;
}

float unpack16(vec2 c) {
  float x = floor(c.x * 255.0 + 0.5) * 256.0 + floor(c.y * 255.0 + 0.5);
  return RANGE_MIN + x / 65535.0 * (RANGE_MAX - RANGE_MIN);
}
`,s=`#version 300 es
precision highp float;
precision highp int;

uniform vec2 uResolution;
uniform float uTime;
uniform float uPixelSize;
uniform float uScale;
uniform float uDensity;
uniform int uEnableRipples;
uniform float uRippleSpeed;
uniform float uRippleThickness;
uniform float uRippleIntensity;
uniform vec2 uClickPos[10];
uniform float uClickAge[10];
uniform ivec2 uOrigin;
uniform vec2 uDrift;
uniform int uHover;
uniform vec2 uMouse;
uniform float uMouseRadius;
uniform float uMousePresence;
uniform float uIntro;
uniform sampler2D uPrev;
uniform float uDecay;
uniform float uFresh;

out vec4 outCell;
${c}
float hash11(float n) { return fract(sin(n) * 43758.5453); }

float vnoise(vec3 p) {
  vec3 ip = floor(p);
  vec3 fp = fract(p);
  float n000 = hash11(dot(ip + vec3(0.0, 0.0, 0.0), vec3(1.0, 57.0, 113.0)));
  float n100 = hash11(dot(ip + vec3(1.0, 0.0, 0.0), vec3(1.0, 57.0, 113.0)));
  float n010 = hash11(dot(ip + vec3(0.0, 1.0, 0.0), vec3(1.0, 57.0, 113.0)));
  float n110 = hash11(dot(ip + vec3(1.0, 1.0, 0.0), vec3(1.0, 57.0, 113.0)));
  float n001 = hash11(dot(ip + vec3(0.0, 0.0, 1.0), vec3(1.0, 57.0, 113.0)));
  float n101 = hash11(dot(ip + vec3(1.0, 0.0, 1.0), vec3(1.0, 57.0, 113.0)));
  float n011 = hash11(dot(ip + vec3(0.0, 1.0, 1.0), vec3(1.0, 57.0, 113.0)));
  float n111 = hash11(dot(ip + vec3(1.0, 1.0, 1.0), vec3(1.0, 57.0, 113.0)));
  vec3 w = fp * fp * fp * (fp * (fp * 6.0 - 15.0) + 10.0);
  float x00 = mix(n000, n100, w.x);
  float x10 = mix(n010, n110, w.x);
  float x01 = mix(n001, n101, w.x);
  float x11 = mix(n011, n111, w.x);
  float y0 = mix(x00, x10, w.y);
  float y1 = mix(x01, x11, w.y);
  return mix(y0, y1, w.z) * 2.0 - 1.0;
}

float fbm2(vec2 uv, float t) {
  vec3 p = vec3(uv * uScale, t);
  float amp = 1.0;
  float freq = 1.0;
  float sum = 1.0;
  for (int i = 0; i < 5; ++i) {
    sum += amp * vnoise(p * freq);
    freq *= 1.25;
    amp *= 1.0;
  }
  return sum * 0.5 + 0.5;
}

void main() {
  ivec2 texel = ivec2(gl_FragCoord.xy);
  float aspectRatio = uResolution.x / uResolution.y;
  float cellPixelSize = 8.0 * uPixelSize;
  vec2 cellId = vec2(texel + uOrigin);
  vec2 cellCoord = cellId * cellPixelSize;
  vec2 uv = cellCoord / uResolution * vec2(aspectRatio, 1.0);

  float base = fbm2(uv + uDrift, uTime * 0.05);
  base = base * 0.5 - 0.65;
  float feed = base + (uDensity - 0.5) * 0.3;
  if (uEnableRipples == 1) {
    for (int i = 0; i < 10; ++i) {
      vec2 pos = uClickPos[i];
      if (pos.x < 0.0) continue;
      vec2 cuv = (((pos - uResolution * 0.5 - cellPixelSize * 0.5) / uResolution)) * vec2(aspectRatio, 1.0);
      float t = max(uClickAge[i], 0.0);
      float r = distance(uv, cuv);
      float waveR = uRippleSpeed * t;
      float ring = exp(-pow((r - waveR) / uRippleThickness, 2.0));
      float atten = exp(-1.0 * t) * exp(-10.0 * r);
      feed = max(feed, ring * atten * uRippleIntensity);
    }
  }

  if (uIntro < 1.0) {
    vec2 center = (-cellPixelSize * 0.5 / uResolution) * vec2(aspectRatio, 1.0);
    float reach = length(vec2(aspectRatio, 1.0)) * 0.5 + 0.2;
    float eased = 1.0 - pow(1.0 - uIntro, 2.4);
    float front = eased * reach;
    float r = distance(uv, center);
    float shown = smoothstep(front + 0.04, front - 0.06, r);
    float ring = exp(-pow((r - front) / 0.07, 2.0)) * (1.0 - uIntro);
    feed = mix(-1.0, feed, shown);
    feed = max(feed, ring * 1.4);
  }

  float brush = 0.0;
  if (uHover > 0) {
    vec2 d = (cellCoord + cellPixelSize * 0.5 + uResolution * 0.5 - uMouse) / max(uMouseRadius, 1.0);
    brush = exp(-dot(d, d)) * uMousePresence;
  }
  vec4 prev = texelFetch(uPrev, texel, 0) * (1.0 - uFresh);
  float trail = max(brush, max(prev.a * uDecay - 1.0 / 255.0, 0.0));
  if (uHover == 2) feed += trail * 0.9;

  outCell = vec4(pack16(feed), clamp((feed + 0.5) * 0.5, 0.0, 1.0), trail);
}`,m=`#version 300 es
precision highp float;
precision highp int;

uniform vec3 uColor;
uniform vec3 uAccent;
uniform vec2 uResolution;
uniform float uTime;
uniform float uClock;
uniform float uPixelSize;
uniform float uPixelJitter;
uniform float uEdgeFade;
uniform int uShapeType;
uniform sampler2D uCells;
uniform ivec2 uOrigin;
uniform ivec2 uCellCount;
uniform float uSoftness;
uniform float uSmoothing;
uniform float uGlow;
uniform float uTwinkle;
uniform float uLightMode;
uniform float uTransparent;
uniform float uNoise;
uniform int uHover;
uniform mat3 uPlane;
uniform float uTilted;

out vec4 fragColor;
${c}
const float BAYER[64] = float[64](${f});

vec2 gDx;
vec2 gDy;

float aaFrom(vec2 grad) {
  return abs(dot(grad, gDx)) + abs(dot(grad, gDy));
}

float maskSquare(vec2 p, float cov, float soft) {
  if (soft <= 0.0) return cov;
  float side = 0.5 * sqrt(clamp(cov, 0.0, 1.0));
  vec2 c = p - 0.5;
  vec2 q = abs(c) - side;
  float d = max(q.x, q.y);
  vec2 grad = q.x > q.y ? vec2(sign(c.x), 0.0) : vec2(0.0, sign(c.y));
  float aa = max(aaFrom(grad), 1e-4);
  return 1.0 - smoothstep(-aa * 0.5, aa * 0.5, d);
}

float maskCircle(vec2 p, float cov) {
  float r = sqrt(cov) * 0.25;
  vec2 c = p - 0.5;
  float len = length(c);
  float d = len - r;
  float aa = 0.5 * aaFrom(c / max(len, 1e-5));
  return cov * (1.0 - smoothstep(-aa, aa, d * 2.0));
}

float maskTriangle(vec2 p, vec2 id, float cov) {
  bool flip = mod(id.x + id.y, 2.0) > 0.5;
  if (flip) p.x = 1.0 - p.x;
  float r = sqrt(cov);
  float d = p.y - r * (1.0 - p.x);
  float aa = max(aaFrom(vec2(flip ? -r : r, 1.0)), 1e-4);
  return cov * clamp(0.5 - d / aa, 0.0, 1.0);
}

float maskDiamond(vec2 p, float cov) {
  float r = sqrt(cov) * 0.564;
  return step(abs(p.x - 0.49) + abs(p.y - 0.49), r);
}

float maskCross(vec2 p, float cov) {
  float s = sqrt(clamp(cov, 0.0, 1.0));
  vec2 c = p - 0.5;
  vec2 q = abs(c);
  float arm = 0.42 * s;
  float bar = 0.13 * s + 0.02;
  float a1 = max(q.x - arm, q.y - bar);
  float a2 = max(q.x - bar, q.y - arm);
  float d = min(a1, a2);
  bool horizontal = a1 < a2 ? q.x - arm > q.y - bar : q.x - bar > q.y - arm;
  vec2 grad = horizontal ? vec2(sign(c.x), 0.0) : vec2(0.0, sign(c.y));
  float aa = max(aaFrom(grad), 1e-4);
  return 1.0 - smoothstep(-aa * 0.5, aa * 0.5, d);
}

float maskRing(vec2 p, float cov) {
  float s = sqrt(clamp(cov, 0.0, 1.0));
  vec2 c = p - 0.5;
  float len = length(c);
  float d = abs(len - 0.3 * s) - 0.09 * s;
  vec2 grad = sign(len - 0.3 * s) * c / max(len, 1e-5);
  float aa = max(aaFrom(grad), 1e-4);
  return 1.0 - smoothstep(-aa * 0.5, aa * 0.5, d);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  float pixelSize = uPixelSize;
  vec2 screen = gl_FragCoord.xy;
  vec4 empty = uTransparent < 0.5 ? vec4(vec3(uLightMode > 0.5 ? 1.0 : 0.0), 1.0) : vec4(0.0);

  float lod = 0.0;
  float depthFade = 1.0;
  if (uTilted > 0.5) {
    vec3 plane = uPlane * vec3(screen.x, uResolution.y - screen.y, 1.0);
    screen = vec2(plane.x, uResolution.y * plane.z - plane.y) / max(plane.z, 1e-4);
    float footprint = length(fwidth(screen));
    lod = smoothstep(0.3, 0.85, footprint / pixelSize);
    depthFade = (1.0 - smoothstep(0.45, 1.0, footprint / (8.0 * pixelSize))) * step(0.0, plane.z);
  }

  vec2 fragCoord = screen - uResolution * 0.5;
  gDx = dFdx(fragCoord) / pixelSize;
  gDy = dFdy(fragCoord) / pixelSize;
  if (depthFade <= 0.0) {
    fragColor = empty;
    return;
  }

  float cellPixelSize = 8.0 * pixelSize;
  vec2 cellId = floor(fragCoord / cellPixelSize);
  ivec2 texel = clamp(ivec2(cellId) - uOrigin, ivec2(0), uCellCount - 1);
  vec2 smoothAt = (fragCoord / cellPixelSize - vec2(uOrigin)) / vec2(uCellCount);
  vec4 blended = texture(uCells, smoothAt);
  float smoothFeed = blended.b * 2.0 - 0.5;
  float feed = smoothFeed;
  float trail = uHover == 1 ? blended.a : 0.0;
  if (uSmoothing < 1.0) {
    vec4 cell = texelFetch(uCells, texel, 0);
    feed = mix(unpack16(cell.rg), smoothFeed, uSmoothing);
    if (uHover == 1) trail = mix(cell.a, blended.a, uSmoothing);
  }

  if (feed < -0.12 * uSoftness && smoothFeed < 0.2 && (lod <= 0.0 || smoothFeed <= 0.0)) {
    fragColor = empty;
    return;
  }

  vec2 pixelId = floor(fragCoord / pixelSize);
  vec2 pixelUV = fragCoord / pixelSize - pixelId;
  ivec2 cellBits = ivec2(mod(pixelId, 8.0));
  float bayer = BAYER[cellBits.y * 8 + cellBits.x] - 0.5;
  float margin = feed + bayer - 0.5;
  float bw = uSoftness > 0.0 ? smoothstep(-0.12 * uSoftness, 0.12 * uSoftness, margin) : step(0.0, margin);

  float h = uPixelJitter > 0.0 || uTwinkle > 0.0 ? fract(sin(dot(pixelId, vec2(127.1, 311.7))) * 43758.5453) : 0.5;
  float jitterScale = 1.0 + (h - 0.5) * uPixelJitter;
  float heat = max(trail, clamp((feed - 1.0) * 2.5, 0.0, 1.0) * min(uGlow * 2.0, 1.0));
  float coverage = bw * jitterScale * (1.0 + heat * 0.35);
  float M;
  float area;
  if (uShapeType == 1) {
    M = maskCircle(pixelUV, coverage);
    area = 0.196;
  } else if (uShapeType == 2) {
    M = maskTriangle(pixelUV, pixelId, coverage);
    area = 0.5;
  } else if (uShapeType == 3) {
    M = maskDiamond(pixelUV, coverage);
    area = 0.62;
  } else if (uShapeType == 4) {
    M = maskCross(pixelUV, coverage);
    area = 0.41;
  } else if (uShapeType == 5) {
    M = maskRing(pixelUV, coverage);
    area = 0.41;
  } else {
    M = maskSquare(pixelUV, coverage, uSoftness);
    area = 1.0;
  }
  if (lod > 0.0) {
    float average = clamp(smoothFeed, 0.0, 1.0) * area * (1.0 + heat * 0.35);
    M = mix(M, average, lod);
  }

  if (uTwinkle > 0.0) {
    float rate = 1.5 + 3.0 * fract(h * 7.31);
    float wave = 0.5 + 0.5 * sin(uClock * rate + h * 37.0);
    M *= 1.0 - uTwinkle * 0.55 * wave * wave;
  }

  float density = clamp(smoothFeed, 0.0, 1.0);
  float glow = 0.0;
  if (uGlow > 0.0) {
    float bloom = smoothstep(0.2, 1.0, density);
    glow = bloom * bloom * uGlow * (uLightMode > 0.5 ? 0.12 : 0.22) * depthFade;
  }

  float fade = depthFade;
  if (uEdgeFade > 0.0) {
    vec2 norm = gl_FragCoord.xy / uResolution;
    vec2 edgeA = clamp(norm / uEdgeFade, 0.0, 1.0);
    vec2 edgeB = clamp((1.0 - norm) / uEdgeFade, 0.0, 1.0);
    vec2 sa = edgeA * edgeA * edgeA * (edgeA * (edgeA * 6.0 - 15.0) + 10.0);
    vec2 sb = edgeB * edgeB * edgeB * (edgeB * (edgeB * 6.0 - 15.0) + 10.0);
    fade *= sa.x * sa.y * sb.x * sb.y;
  }
  M = clamp(M, 0.0, 1.0) * fade;
  glow *= fade;

  float hot = clamp(heat, 0.0, 1.0);
  float tone = smoothstep(0.3, 1.0, density) * 0.85;
  vec3 color = mix(uColor, uAccent, max(tone, hot));
  vec3 lit = uLightMode > 0.5 ? color * (1.0 - 0.35 * hot) : mix(color, vec3(1.0), 0.45 * hot);
  if (uNoise > 0.0) {
    float n = hash(floor(gl_FragCoord.xy) + floor(uTime * 60.0));
    lit = clamp(lit + (n - 0.5) * uNoise, 0.0, 1.0);
  }

  vec3 haze = uLightMode > 0.5 ? mix(color, vec3(1.0), 0.35) : color;
  float alpha = M + glow * (1.0 - M);
  vec3 premul = lit * M + haze * glow * (1.0 - M);
  if (uTransparent < 0.5) {
    vec3 paper = vec3(uLightMode > 0.5 ? 1.0 : 0.0);
    fragColor = vec4(premul + paper * (1.0 - alpha), 1.0);
    return;
  }
  fragColor = vec4(premul, alpha);
}`,d=(e,t,o)=>Math.min(o,Math.max(t,e)),p=(e,t,o)=>{let a=e.createShader(t);return a?(e.shaderSource(a,o),e.compileShader(a),e.getShaderParameter(a,e.COMPILE_STATUS))?a:(e.deleteShader(a),null):null},h=(e,t)=>{let o=p(e,e.VERTEX_SHADER,u),a=p(e,e.FRAGMENT_SHADER,t),r=e.createProgram();if(!o||!a||!r)return null;if(e.attachShader(r,o),e.attachShader(r,a),e.linkProgram(r),e.deleteShader(o),e.deleteShader(a),!e.getProgramParameter(r,e.LINK_STATUS))return e.deleteProgram(r),null;let i={},l=e.getProgramParameter(r,e.ACTIVE_UNIFORMS);for(let t=0;t<l;t++){let o=e.getActiveUniform(r,t);if(!o)continue;let a=o.name.replace(/\[0\]$/,"");i[a]=e.getUniformLocation(r,a)}return{program:r,uniforms:i}},v=new Map,x=e=>{let t=String(e),o=v.get(t);if(o)return o;let a=g(e);return v.size>64&&v.clear(),v.set(t,a),a},g=e=>{let t=String(e||"#ffffff").replace("#","").trim();(3===t.length||4===t.length)&&(t=t.slice(0,3).split("").map(e=>e+e).join(""));let o=parseInt(t.slice(0,6),16);return Number.isNaN(o)?[1,1,1]:[(o>>16&255)/255,(o>>8&255)/255,(255&o)/255]},R=(e,t)=>{let o=Array(9);for(let a=0;a<3;a++)for(let r=0;r<3;r++)o[3*a+r]=e[3*a]*t[r]+e[3*a+1]*t[3+r]+e[3*a+2]*t[6+r];return o},M=({variant:e="square",pixelSize:t=3,color:o="#B497CF",accentColor:n,className:f,style:u,patternScale:c=2,patternDensity:p=1,pixelSizeJitter:v=0,enableRipples:g=!0,rippleIntensityScale:M=1,rippleThickness:E=.1,rippleSpeed:y=.3,autoPauseOffscreen:w=!0,speed:T=.5,transparent:b=!0,edgeFade:S=.5,noiseAmount:A=0,softness:F=.6,smoothing:C=1,glow:P=.4,twinkle:_=.25,drift:k=.2,driftAngle:I=30,hoverEffect:D="reveal",hoverRadius:N=140,autoRipple:U=0,tiltX:z=0,tiltY:B=0,intro:q=!0,variation:L,lightMode:X=!1,dpr:G})=>{let O=(0,r.useRef)(null),V=(0,r.useRef)(null),$=(0,r.useRef)(null),H={variant:i[e]??0,pixelSize:Math.max(.5,t),color:o,accentColor:n||o,patternScale:c,patternDensity:p,pixelSizeJitter:v,enableRipples:g,rippleIntensityScale:M,rippleThickness:Math.max(.001,E),rippleSpeed:y,autoPauseOffscreen:w,speed:T,transparent:b,edgeFade:d(S,0,1),noiseAmount:A,softness:d(F,0,1),smoothing:d(C,0,1),glow:d(P,0,2),twinkle:d(_,0,1),drift:k,driftAngle:I,hoverEffect:l[D]??0,hoverRadius:Math.max(10,N),autoRipple:Math.max(0,U),tiltX:d(z,-70,70),tiltY:d(B,-70,70),intro:q,variation:L,lightMode:X,dpr:G},Y=(0,r.useRef)(H);return Y.current=H,(0,r.useEffect)(()=>{let e=O.current,t=V.current,o=t?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!e||!t||!o)return;let a=h(o,s),r=h(o,m);if(!a||!r)return;let i=a.uniforms,l=r.uniforms,n=o.createVertexArray(),f=[0,1].map(()=>{var e;let t,a=(e=o.LINEAR,t=o.createTexture(),o.bindTexture(o.TEXTURE_2D,t),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,e),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,e),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),o.texImage2D(o.TEXTURE_2D,0,o.RGBA8,1,1,0,o.RGBA,o.UNSIGNED_BYTE,null),t),r=o.createFramebuffer();return o.bindFramebuffer(o.FRAMEBUFFER,r),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,a,0),{texture:a,framebuffer:r}});o.bindFramebuffer(o.FRAMEBUFFER,null);let u=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,c={width:1,height:1,ratio:1,plane:null,tiltKey:""},p={x:0,y:0,w:1,h:1,key:""},v={x:0,y:0,inside:!1},g={x:0,y:0,ready:!1},M=new Float32Array(20).fill(-1),E=new Float32Array(10),y=new Float32Array(10),w=0,T=0,b=!0,S=Y.current.variation,A="number"==typeof S?37*S:1e3*(()=>{if(window.crypto?.getRandomValues){let e=new Uint32Array(1);return window.crypto.getRandomValues(e),e[0]/0xffffffff}return Math.random()})(),F=0,C=0,P=0,_=0,k=0,I=Y.current.intro&&!u?0:1,D=1.2,N=0,U=0,z=!0,B=0,q=e=>A+F*e.speed,L=e=>{let a=8*(e.pixelSize*c.ratio),r=t.width,i=t.height,l=-r/2,n=r/2,u=-i/2,s=i/2;if(c.plane){for(let[e,t]of(l=1/0,n=-1/0,u=1/0,s=-1/0,[[0,0],[r,0],[0,i],[r,i],[r/2,0],[r/2,i],[0,i/2],[r,i/2]])){let[o,a]=j(e,t);o<-1e5||(l=Math.min(l,o-r/2),n=Math.max(n,o-r/2),u=Math.min(u,a-i/2),s=Math.max(s,a-i/2))}Number.isFinite(l)||(l=-r/2,n=r/2,u=-i/2,s=i/2)}let m=Math.floor((l-a)/a),d=Math.floor((n+a)/a),h=Math.floor((u-a)/a),v=Math.max(1,Math.min(2048,d-m+1)),x=Math.max(1,Math.min(2048,Math.floor((s+a)/a)-h+1)),g=`${m}:${h}:${v}:${x}`;if(g!==p.key){for(let e of(p.key=g,p.x=m,p.y=h,p.w=v,p.h=x,f))o.bindTexture(o.TEXTURE_2D,e.texture),o.texImage2D(o.TEXTURE_2D,0,o.RGBA8,v,x,0,o.RGBA,o.UNSIGNED_BYTE,null);b=!0}},X=new Float32Array(20),G=(e,r)=>{for(let e=0;e<10;e++){if(M[2*e]<0){X[2*e]=-1,X[2*e+1]=-1;continue}let[t,o]=j(M[2*e],M[2*e+1]);X[2*e]=Math.max(t,0),X[2*e+1]=o}let[l,u]=j(g.x,g.y),s=f[T],m=f[1-T];o.bindFramebuffer(o.FRAMEBUFFER,m.framebuffer),o.viewport(0,0,p.w,p.h),o.disable(o.BLEND),o.useProgram(a.program),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,s.texture),o.uniform1i(i.uPrev,0),o.uniform2f(i.uResolution,t.width,t.height),o.uniform1f(i.uTime,q(e)),o.uniform1f(i.uPixelSize,e.pixelSize*c.ratio),o.uniform1f(i.uScale,e.patternScale),o.uniform1f(i.uDensity,e.patternDensity),o.uniform1i(i.uEnableRipples,+!!e.enableRipples),o.uniform1f(i.uRippleSpeed,e.rippleSpeed),o.uniform1f(i.uRippleThickness,e.rippleThickness),o.uniform1f(i.uRippleIntensity,e.rippleIntensityScale),o.uniform2fv(i.uClickPos,X),o.uniform1fv(i.uClickAge,y),o.uniform2i(i.uOrigin,p.x,p.y),o.uniform2f(i.uDrift,_,k),o.uniform1i(i.uHover,e.hoverEffect),o.uniform2f(i.uMouse,l,u),o.uniform1f(i.uMouseRadius,e.hoverRadius*c.ratio),o.uniform1f(i.uMousePresence,P),o.uniform1f(i.uIntro,I),o.uniform1f(i.uDecay,r),o.uniform1f(i.uFresh,+!!b),o.bindVertexArray(n),o.drawArrays(o.TRIANGLES,0,3),o.bindFramebuffer(o.FRAMEBUFFER,null),T=1-T,b=!1},H=()=>{let e=Y.current;if(o.viewport(0,0,t.width,t.height),o.clearColor(0,0,0,0),o.clear(o.COLOR_BUFFER_BIT),o.useProgram(r.program),o.activeTexture(o.TEXTURE0),o.bindTexture(o.TEXTURE_2D,f[T].texture),o.uniform1i(l.uCells,0),o.uniform3fv(l.uColor,x(e.color)),o.uniform3fv(l.uAccent,x(e.accentColor)),o.uniform2f(l.uResolution,t.width,t.height),o.uniform1f(l.uTime,q(e)),o.uniform1f(l.uClock,C),o.uniform1f(l.uPixelSize,e.pixelSize*c.ratio),o.uniform1f(l.uPixelJitter,e.pixelSizeJitter),o.uniform1f(l.uEdgeFade,e.edgeFade),o.uniform1i(l.uShapeType,e.variant),o.uniform2i(l.uOrigin,p.x,p.y),o.uniform2i(l.uCellCount,p.w,p.h),o.uniform1f(l.uSoftness,e.softness),o.uniform1f(l.uSmoothing,e.smoothing),o.uniform1f(l.uGlow,e.glow),o.uniform1f(l.uTwinkle,u?0:e.twinkle),o.uniform1f(l.uLightMode,+!!e.lightMode),o.uniform1f(l.uTransparent,+!!e.transparent),o.uniform1f(l.uNoise,e.noiseAmount),o.uniform1i(l.uHover,e.hoverEffect),o.uniform1f(l.uTilted,+!!c.plane),c.plane){let e=c.plane;o.uniformMatrix3fv(l.uPlane,!1,[e[0],e[3],e[6],e[1],e[4],e[7],e[2],e[5],e[8]])}o.bindVertexArray(n),o.drawArrays(o.TRIANGLES,0,3),o.bindVertexArray(null)},j=(e,o)=>{let a=c.plane;if(!a)return[e,o];let r=t.height,i=r-o,l=a[6]*e+a[7]*i+a[8];return l<=1e-4?[-1e6,-1e6]:[(a[0]*e+a[1]*i+a[2])/l,r-(a[3]*e+a[4]*i+a[5])/l]},J=e=>{var o,a,r,i;let l,n,f,u,s;c.plane=e.tiltX||e.tiltY?(o=e.tiltX,a=e.tiltY,r=t.width,i=t.height,l=o*Math.PI/180,n=a*Math.PI/180,f=1.25*Math.max(r,i),(e=>{let[t,o,a,r,i,l,n,f,u]=e,c=i*u-l*f,s=-(r*u-l*n),m=r*f-i*n,d=t*c+o*s+a*m||1;return[c/d,-(o*u-a*f)/d,(o*l-a*i)/d,s/d,(t*u-a*n)/d,-(t*l-a*r)/d,m/d,-(t*f-o*n)/d,(t*i-o*r)/d]})(R(R([1,0,u=r/2,0,1,s=i/2,0,0,1],[Math.cos(n),0,0,Math.sin(l)*Math.sin(n),Math.cos(l),0,Math.sin(n)*Math.cos(l)/f,-Math.sin(l)/f,1]),[1,0,-u,0,1,-s,0,0,1]))):null,c.tiltKey=`${e.tiltX}:${e.tiltY}:${t.width}:${t.height}`},K=()=>{let o=Y.current;c.width=Math.max(1,e.clientWidth),c.height=Math.max(1,e.clientHeight),c.ratio=Math.min(o.dpr||window.devicePixelRatio||1,2),t.width=Math.max(1,Math.round(c.width*c.ratio)),t.height=Math.max(1,Math.round(c.height*c.ratio)),g.ready||(g.ready=!0,g.x=t.width/2,g.y=t.height/2),J(o),L(o),G(o,0),H(),Q()},W=e=>{N=0;let o=Y.current;if(!z&&o.autoPauseOffscreen||document.hidden)return;let a=U?d((e-U)/1e3,0,.05):0;if(U=e,u||(F+=a),C+=a,!u&&o.drift){let e=o.driftAngle*Math.PI/180;_+=Math.cos(e)*o.drift*a*.05,k+=Math.sin(e)*o.drift*a*.05}!u&&o.enableRipples&&o.autoRipple>0&&I>=1&&(D-=a)<=0&&(D=o.autoRipple*(.7+.6*Math.random()),et((.15+.7*Math.random())*c.width,(.15+.7*Math.random())*c.height));for(let e=0;e<10;e++)y[e]=(C-E[e])*.5;let r=v.x*c.ratio,i=(c.height-v.y)*c.ratio,l=1-Math.exp(-a/.08);v.inside&&(g.x+=(r-g.x)*l,g.y+=(i-g.y)*l),P+=(!!v.inside-P)*(1-Math.exp(-a/.25)),`${o.tiltX}:${o.tiltY}:${t.width}:${t.height}`!==c.tiltKey&&J(o),L(o);let n=o.hoverEffect?Math.exp(-a/.45):0;G(o,n),H(),I<1&&(I=Math.min(1,I+a/1.8));let f=!u&&(0!==o.speed||0!==o.drift||o.twinkle>0||o.autoRipple>0&&o.enableRipples);f=f||I<1||P>.001;for(let e=0;e<10;e++)f=f||M[2*e]>=0&&y[e]<8;(B=f?0:B+a)<1.5&&(N=requestAnimationFrame(W))};function Q(){B=0,N||!z&&Y.current.autoPauseOffscreen||document.hidden||(U=0,N=requestAnimationFrame(W))}let Z=t=>{let o=e.getBoundingClientRect(),a=t.clientX-o.left,r=t.clientY-o.top;return{x:a,y:r,inside:a>=0&&r>=0&&a<=o.width&&r<=o.height}},ee=e=>{let{x:t,y:o,inside:a}=Z(e),r=v.inside;v.inside=a,a&&(v.x=t,v.y=o,r||(g.x=t*c.ratio,g.y=(c.height-o)*c.ratio)),(a||r)&&Q()};function et(e,t){M[2*w]=e*c.ratio,M[2*w+1]=(c.height-t)*c.ratio,E[w]=C,w=(w+1)%10,Q()}let eo=e=>{let t=Y.current,{x:o,y:a,inside:r}=Z(e);r&&!u&&t.enableRipples&&et(o,a)},ea=()=>{v.inside=!1,Q()},er=()=>Q(),ei=new ResizeObserver(K);ei.observe(e);let el=new IntersectionObserver(e=>{(z=e.some(e=>e.isIntersecting))&&Q()});return el.observe(e),window.addEventListener("pointermove",ee,{passive:!0}),window.addEventListener("pointerdown",eo,{passive:!0}),document.documentElement.addEventListener("pointerleave",ea),document.addEventListener("visibilitychange",er),K(),$.current=Q,()=>{for(let e of(cancelAnimationFrame(N),$.current=null,ei.disconnect(),el.disconnect(),window.removeEventListener("pointermove",ee),window.removeEventListener("pointerdown",eo),document.documentElement.removeEventListener("pointerleave",ea),document.removeEventListener("visibilitychange",er),f))o.deleteTexture(e.texture),o.deleteFramebuffer(e.framebuffer);o.deleteVertexArray(n),o.deleteProgram(a.program),o.deleteProgram(r.program),t.isConnected||o.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,r.useEffect)(()=>{$.current?.()}),(0,a.jsx)("div",{ref:O,className:["relative h-full w-full overflow-hidden",f].filter(Boolean).join(" "),style:u,"aria-label":"PixelBlast interactive background",children:(0,a.jsx)("canvas",{ref:V,className:"absolute inset-0 block h-full w-full","aria-hidden":"true"})})}}}]);