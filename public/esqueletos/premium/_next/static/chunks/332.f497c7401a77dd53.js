"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[332],{3332:(e,t,o)=>{o.r(t),o.d(t,{default:()=>y});var r=o(3180),u=o(4592);let i={none:0,aperture:1,shadow:2,slot:3},a=2*Math.PI,l=`#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`,n=`#version 300 es
precision highp float;
uniform vec2 uGrid;
uniform float uTime;
uniform float uAmplitude;
uniform float uFrequency;
uniform float uLevels;
uniform float uDecay;
uniform float uReveal;
uniform float uRise;
uniform vec4 uSeed;
uniform sampler2D uPrevious;
out vec4 outColor;

float field(vec2 uv, float t) {
  uv = (uv - 0.5) * uFrequency + 0.5;
  float f = 0.0;
  f += 0.7 * sin(0.5 * uv.x + t / 5.0 + uSeed.x);
  f += 3.0 * sin(1.6 * uv.y + t / 5.0 + uSeed.y);
  f += sin(10.0 * (uv.y * sin(t / 2.0 + uSeed.z) + uv.x * cos(t / 5.0)) + t / 2.0);
  float cx = uv.x + 0.5 * sin(t / 2.0 + uSeed.w);
  float cy = uv.y + 0.5 * cos(t / 4.0 + uSeed.x * 0.7);
  f += 0.4 * sin(sqrt(100.0 * cx * cx + 100.0 * cy * cy + 1.0) + t);
  f += 0.9 * sin(sqrt(75.0 * cx * cx + 25.0 * cy * cy + 1.0) + t);
  f -= 1.4 * sin(sqrt(256.0 * cx * cx + 25.0 * cy * cy + 1.0) + t);
  f += 0.3 * sin(0.5 * uv.y + uv.x + sin(t));
  return f;
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy);
  vec2 uv = (cell + 0.5) / uGrid;
  float s = (0.5 + 0.499 * sin(field(uv, uTime) * uAmplitude)) * mix(1.0 / uLevels, 1.0, uReveal);
  float level = floor(s * uLevels) / max(uLevels - 1.0, 1.0);
  float previous = texelFetch(uPrevious, ivec2(cell), 0).r;
  float lifted = min(level, previous + uRise);
  outColor = vec4(max(lifted, previous * uDecay - 0.004), level, 0.0, 1.0);
}`,f=`#version 300 es
precision highp float;
uniform sampler2D uContent;
uniform vec2 uSize;
out vec4 outColor;

void main() {
  float v = texture(uContent, gl_FragCoord.xy / uSize).r;
  outColor = vec4(v * v, 0.0, 0.0, 1.0);
}`,s=`#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uSize;
uniform vec2 uDirection;
uniform float uSigma;
out vec4 outColor;

void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  float stride = max(uSigma * 0.55, 0.5);
  float total = 0.0;
  float sum = 0.0;
  for (int i = -7; i <= 7; i++) {
    float x = float(i) * stride;
    float w = exp(-0.5 * x * x / (uSigma * uSigma));
    sum += texture(uSource, uv + uDirection * x / uSize).r * w;
    total += w;
  }
  outColor = vec4(sum / total, 0.0, 0.0, 1.0);
}`,m=`#version 300 es
precision highp float;
uniform sampler2D uContent;
uniform sampler2D uGlow;
uniform vec2 uGrid;
uniform vec2 uResolution;
uniform float uPixel;
uniform float uTime;
uniform vec3 uColor;
uniform vec3 uBackground;
uniform float uOpaque;
uniform float uLight;
uniform float uLines;
uniform float uScanline;
uniform float uCurve;
uniform float uCorners;
uniform int uMaskType;
uniform float uMask;
uniform float uBloom;
uniform float uBrightness;
uniform float uNoise;
uniform float uFlicker;
uniform float uInterference;
uniform float uVignette;
uniform float uShift;
uniform float uWarm;
uniform float uFocus;
uniform float uStatic;
uniform float uRoll;
uniform float uTear;
uniform float uGain;
uniform vec4 uMagnet;
uniform float uPurity;
out vec4 outColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec2 curve(vec2 uv) {
  if (uCurve <= 0.0) return uv;
  vec2 p = (uv - 0.5) * 2.0;
  float corner = uCurve / sqrt(max(uCurve * uCurve - 2.0, 0.001));
  p = uCurve * p / sqrt(max(uCurve * uCurve - dot(p, p), 0.001));
  p /= corner;
  return p * 0.5 + 0.5;
}

float lineValue(float x, float y) {
  if (x < 0.0 || x > 1.0 || y < 0.0 || y > 1.0) return 0.0;
  float cx = x * uGrid.x - 0.5;
  float c0 = floor(cx);
  int row = int(clamp(floor(y * uGrid.y), 0.0, uGrid.y - 1.0));
  float a = texelFetch(uContent, ivec2(int(clamp(c0, 0.0, uGrid.x - 1.0)), row), 0).r;
  float b = texelFetch(uContent, ivec2(int(clamp(c0 + 1.0, 0.0, uGrid.x - 1.0)), row), 0).r;
  float soft = mix(0.5, 0.14, uFocus);
  return pow(mix(a, b, smoothstep(0.5 - soft, 0.5 + soft, cx - c0)), 1.25);
}

float beam(vec2 uv) {
  float ly = uv.y * uLines - 0.5;
  float r0 = floor(ly);
  float f = ly - r0;
  float a = lineValue(uv.x, (r0 + 0.5) / uLines);
  float b = lineValue(uv.x, (r0 + 1.5) / uLines);
  float nearest = f < 0.5 ? a : b;
  float sa = mix(0.16, 0.34, sqrt(a));
  float sb = mix(0.16, 0.34, sqrt(b));
  float lit = a * exp(-0.5 * f * f / (sa * sa)) + b * exp(-0.5 * (1.0 - f) * (1.0 - f) / (sb * sb));
  return mix(nearest, lit * 1.18, uScanline * mix(0.3, 1.0, uFocus));
}

vec3 maskAt(vec2 px) {
  if (uMaskType == 0 || uMask <= 0.0) return vec3(1.0);
  float size = max(1.0, floor(uPixel + 0.5));
  vec2 q = floor(px / size);
  float low = 1.0 - uMask;
  vec3 m = vec3(low);
  float column = q.x;
  if (uMaskType == 2) column += mod(floor(q.y / 2.0), 2.0) * 1.5;
  int stripe = int(mod(floor(column), 3.0));
  if (stripe == 0) m.r = 1.0;
  else if (stripe == 1) m.g = 1.0;
  else m.b = 1.0;
  if (uMaskType == 2 && mod(q.y, 2.0) > 0.5) m *= mix(1.0, 0.72, uMask);
  if (uMaskType == 3) {
    float slot = mod(q.y + mod(floor(q.x / 3.0), 2.0) * 2.0, 4.0);
    if (slot < 1.0) m *= mix(1.0, 0.45, uMask);
  }
  return m / sqrt((1.0 + 2.0 * low) / 3.0);
}

vec3 phosphor(vec3 cov) {
  float peak = max(max(uColor.r, uColor.g), max(uColor.b, 0.001));
  vec3 weight = 1.0 - uColor / peak;
  return uColor * cov * pow(max(cov, vec3(0.0001)), 0.7 * weight);
}

void main() {
  vec2 frag = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / uResolution.y;
  vec2 uv = curve(frag);
  float shape = 1.0;
  if (uCorners > 0.0) {
    float margin = uCorners * 0.035;
    float radius = uCorners * 0.1;
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 box = (0.5 - margin) * vec2(aspect, 1.0);
    vec2 q = abs(p) - box + radius;
    float sd = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
    float aa = max(fwidth(sd), 0.0005);
    shape = (1.0 - smoothstep(-aa, aa, sd)) * mix(1.0, smoothstep(0.0, 0.06, -sd), 0.35);
    uv = (uv - 0.5) / (1.0 - 2.0 * margin) + 0.5;
  }
  float rolling = step(0.0001, abs(uRoll));
  uv.y += uRoll;
  float wrapped = fract(uv.y);
  uv.y = mix(uv.y, wrapped, rolling);
  float offset = fract(uRoll);
  float reach = smoothstep(0.0, 0.08, min(offset, 1.0 - offset));
  float blank = mix(1.0, smoothstep(0.0, 0.05, wrapped) * smoothstep(1.0, 0.95, wrapped), rolling * reach);

  float line = floor(uv.y * uLines);
  float tick = floor(uTime * 30.0);
  uv.x += uTear * (sin(uv.y * 21.0 + uTime * 37.0) * 0.6 + hash(vec2(line, tick)) - 0.5) * 0.05;
  uv.x += uInterference * 0.003 * (hash(vec2(line * 0.37, floor(uTime * 24.0))) - 0.5);

  vec2 dp = (frag - uMagnet.xy) * vec2(aspect, 1.0);
  float fall = exp(-dot(dp, dp) / max(uMagnet.w * uMagnet.w, 0.0001));
  vec2 swirl = vec2(-dp.y, dp.x) / vec2(aspect, 1.0) * fall * uMagnet.z * 0.5;
  vec3 spread = mix(vec3(0.85), vec3(1.0, 0.6, 0.2), uPurity);

  vec3 level = vec3(
    beam(uv + swirl * spread.r + vec2(uShift, 0.0)),
    beam(uv + swirl * spread.g),
    beam(uv + swirl * spread.b - vec2(uShift, 0.0))
  );

  float turn = uTime * 0.35;
  vec2 axis = vec2(cos(turn), sin(turn));
  float lobe = dot(dp, axis) / max(uMagnet.w, 0.0001);
  float side = dot(dp, vec2(-axis.y, axis.x)) / max(uMagnet.w, 0.0001);
  vec3 purity = vec3(lobe, -0.35 * lobe + 0.6 * side, -lobe);
  level *= 1.0 + uPurity * fall * uMagnet.z * 0.9 * purity;

  float glow = texture(uGlow, uv).r * uBloom;
  float hum = 1.0 - uInterference * 0.24 * smoothstep(0.2, 1.0, 0.5 + 0.5 * sin((frag.y - uTime * 0.09) * 6.2831853));
  float flick = 1.0 + uFlicker * 0.1 * (hash(vec2(floor(uTime * 60.0), 7.3)) - 0.5);
  float grain = hash(gl_FragCoord.xy + fract(uTime) * 173.0) - 0.5;
  vec2 v = frag - 0.5;
  float vignette = mix(1.0, smoothstep(0.0, 1.0, clamp(1.0 - dot(v, v) * 2.0, 0.0, 1.0)), uVignette);
  float gain = uBrightness * hum * flick * vignette * blank * uGain * uWarm;

  float noise = hash(floor(gl_FragCoord.xy / (uPixel * 1.5)) + fract(uTime * 13.7) * 91.0);
  level = mix(level, vec3(noise * noise * 1.15), uStatic);
  level *= gain * (1.0 + grain * uNoise * 2.0);
  level *= maskAt(gl_FragCoord.xy);
  glow *= gain * shape * (1.0 + 0.6 * (1.0 - uFocus));
  level *= shape;

  vec3 color;
  float alpha;
  if (uLight < 0.5) {
    vec3 cov = clamp(level, 0.0, 1.0);
    vec3 light = phosphor(cov) + uColor * glow * 0.5 * (1.0 - cov);
    vec3 excess = max(level - 1.1, 0.0);
    light += (1.0 - light) * (1.0 - exp(-excess * 0.6));
    light = clamp(light, 0.0, 1.0);
    color = uBackground + light * (1.0 - uBackground);
    alpha = max(max(light.r, light.g), light.b);
    if (uOpaque < 0.5) color = light;
  } else {
    vec3 cov = clamp(level * 0.86, 0.0, 0.88);
    cov += clamp(glow * 0.12, 0.0, 0.2) * (1.0 - cov);
    color = mix(uBackground, uColor, cov);
    alpha = max(max(cov.r, cov.g), cov.b);
    if (uOpaque < 0.5) color = uColor * cov;
  }
  outColor = uOpaque > 0.5 ? vec4(color, 1.0) : vec4(color, alpha);
}`,c=(e,t,o)=>Math.min(o,Math.max(t,e)),v=e=>e*e*(3-2*e),h=null,d=(e,t)=>{if("transparent"===e)return null;if("u"<typeof document||(h||(h=document.createElement("canvas").getContext("2d")),!h))return t;h.fillStyle="#000000",h.fillStyle=e;let o=h.fillStyle;if(o.startsWith("#")){let e=parseInt(o.slice(1),16);return[(e>>16&255)/255,(e>>8&255)/255,(255&e)/255]}let r=/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/.exec(o);return r?void 0!==r[4]&&0===Number(r[4])?null:[Number(r[1])/255,Number(r[2])/255,Number(r[3])/255]:t},p=(e,t,o)=>{let r=e.createShader(t);return r?(e.shaderSource(r,o),e.compileShader(r),e.getShaderParameter(r,e.COMPILE_STATUS))?r:(e.deleteShader(r),null):null},g=(e,t,o)=>{let r=p(e,e.VERTEX_SHADER,l),u=p(e,e.FRAGMENT_SHADER,t);if(!r||!u)return null;let i=e.createProgram();if(!i)return null;if(e.attachShader(i,r),e.attachShader(i,u),e.bindAttribLocation(i,0,"aPosition"),e.linkProgram(i),e.deleteShader(r),e.deleteShader(u),!e.getProgramParameter(i,e.LINK_STATUS))return e.deleteProgram(i),null;let a={};return o.forEach(t=>{a[t]=e.getUniformLocation(i,t)}),{program:i,uniforms:a}},x=(e,t,o)=>{let r=e.createTexture();e.bindTexture(e.TEXTURE_2D,r),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,t,o,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let u=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,u),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,r,0),e.clearColor(0,0,0,1),e.clear(e.COLOR_BUFFER_BIT),{texture:r,framebuffer:u,width:t,height:o}},w=(e,t)=>{t&&(e.deleteTexture(t.texture),e.deleteFramebuffer(t.framebuffer))},M=()=>window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1;function y({color:e="#c755f7",backgroundColor:t="#120f17",lightMode:o=!1,speed:l=.5,variation:h=0,waveAmplitude:p=.3,waveFrequency:b=2.5,levels:T=3,columns:E=80,persistence:R=.4,curvature:S=.25,corners:C=0,scanlineStrength:k=.6,scanlineFrequency:A=200,mask:F="aperture",maskStrength:P=.3,bloom:_=1.5,bloomRadius:L=1,rgbShift:q=.003,noise:G=.1,flicker:D=.15,interference:B=.2,vignette:I=.3,brightness:U=1,intro:N=!0,mouseReact:O=!0,mouseStrength:X=.5,changeOnClick:z=!0,dpr:V=2,fps:W=60,paused:Y=!1,className:H="",style:j}){let K=(0,u.useRef)(null),J={ink:(0,u.useMemo)(()=>d(e,[.78,.33,.97])??[.78,.33,.97],[e]),paper:(0,u.useMemo)(()=>d(t,[.07,.06,.09]),[t]),lightMode:o,speed:l,variation:h,amplitude:Math.max(0,p)/.28,frequency:Math.max(.01,b)/2.2,levels:c(Math.round(T),2,12),columns:c(Math.round(E),8,400),persistence:c(R,0,.98),curve:S>.001?1.1+.42/S:0,corners:c(C,0,1),scanline:c(k,0,1),lines:c(A,20,1200),mask:i[F]??0,maskStrength:c(P,0,1),bloom:Math.max(0,_),bloomRadius:Math.max(.05,L),rgbShift:q,noise:Math.max(0,G),flicker:Math.max(0,D),interference:Math.max(0,B),vignette:c(I,0,1),brightness:Math.max(0,U),intro:N,mouseReact:O,mouseStrength:Math.max(0,X),changeOnClick:z,dpr:Math.max(.5,V),fps:Math.max(1,W),paused:Y},Q=(0,u.useRef)(J);return Q.current=J,(0,u.useEffect)(()=>{let e=K.current;if(!e)return;let t=document.createElement("canvas");t.className="absolute inset-0 block h-full w-full",e.appendChild(t);let o=t.getContext("webgl2",{alpha:!0,antialias:!1,depth:!1,stencil:!1,premultipliedAlpha:!0,powerPreference:"high-performance"});if(!o)return void t.remove();let r=g(o,n,["uGrid","uTime","uAmplitude","uFrequency","uLevels","uDecay","uReveal","uRise","uSeed","uPrevious"]),u=g(o,f,["uContent","uSize"]),i=g(o,s,["uSource","uSize","uDirection","uSigma"]),l=g(o,m,["uContent","uGlow","uGrid","uResolution","uPixel","uTime","uColor","uBackground","uOpaque","uLight","uLines","uScanline","uCurve","uCorners","uMaskType","uMask","uBloom","uBrightness","uNoise","uFlicker","uInterference","uVignette","uShift","uWarm","uFocus","uStatic","uRoll","uTear","uGain","uMagnet","uPurity"]);if(!r||!u||!i||!l)return void t.remove();let h=o.createVertexArray();o.bindVertexArray(h);let d=o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,d),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),o.STATIC_DRAW),o.enableVertexAttribArray(0),o.vertexAttribPointer(0,2,o.FLOAT,!1,0,0);let p={width:1,height:1,pixel:1,grid:[0,0],cells:[null,null],glows:[null,null],flip:0,time:0,clock:0,last:0,raf:0,visible:!1,introAt:-1,flipAt:-1,flipped:!0,channel:0,pointer:[.5,.5],magnet:[.5,.5,0,0,0],magnetGoal:0,lost:!1,quiet:0,seen:null},y=()=>{let o=Q.current,r=Math.min(window.devicePixelRatio||1,o.dpr),u=Math.max(1,Math.round(e.clientWidth*r)),i=Math.max(1,Math.round(e.clientHeight*r));p.pixel=r,(u!==p.width||i!==p.height)&&(p.quiet=0,p.width=u,p.height=i,t.width=u,t.height=i)},b=(e,t,r)=>{o.bindFramebuffer(o.FRAMEBUFFER,e?e.framebuffer:null),o.viewport(0,0,t,r),o.drawArrays(o.TRIANGLES,0,3)},T=(e,t,r)=>{o.activeTexture(o.TEXTURE0+e),o.bindTexture(o.TEXTURE_2D,t),o.uniform1i(r,e)},E=e=>{if(p.raf=requestAnimationFrame(E),!p.visible||document.hidden||p.lost){p.last=e;return}let t=Q.current,n=1e3/t.fps;if(p.last&&e-p.last<n-1)return;let f=p.last?Math.min((e-p.last)/1e3,.1):1/60;p.last=e;let s=M();p.clock+=f,p.introAt<0&&(p.introAt=p.clock),t.paused||s||(p.time+=f*t.speed);let m=p.magnet,h=a/.3;for(let e=0;e<2;e++){let t=-h*h*(m[e]-p.pointer[e])-2*h*m[2+e];m[2+e]+=t*f,m[e]+=m[2+e]*f}let d=t.mouseReact&&!s?p.magnetGoal:0;m[4]+=(d-m[4])*(1-Math.exp(-f/.18));let g=t.paused||s,R=Math.abs(m[4]-d)>.002||m[4]>.002&&(Math.abs(m[2])+Math.abs(m[3])>5e-4||Math.abs(m[0]-p.pointer[0])>5e-4),S=p.flipAt>=0||t.intro&&!s&&p.clock-p.introAt<1.6||R;p.seen!==t||S||!g?p.quiet=0:p.quiet+=1,p.seen=t,p.quiet>90||(y(),((e,t)=>{var n,f;let s,m,h,d,g,M,y,E,R,S,C=Q.current;m=c(Math.round(.56*(s=Q.current.columns)*p.height/Math.max(p.width,1)),4,300),(s!==p.grid[0]||m!==p.grid[1])&&(p.cells.forEach(e=>w(o,e)),p.cells=[x(o,s,m),x(o,s,m)],p.grid=[s,m]),h=Math.max(1,Math.round(p.width/4)),d=Math.max(1,Math.round(p.height/4)),(g=p.glows[0])&&g.width===h&&g.height===d||(p.glows.forEach(e=>w(o,e)),p.glows=[x(o,h,d),x(o,h,d)]);let[k,A]=p.grid,F=(M=43758.5453*Math.sin(12.9898*(n=C.variation+p.channel)+1.7),y=24634.6345*Math.sin(78.233*n+4.1),E=17431.7731*Math.sin(37.719*n+2.9),R=31337.1337*Math.sin(91.113*n+.3),S=e=>(e-Math.floor(e))*a,0===n?[0,0,0,0]:[S(M),S(y),S(E),S(R)]),P=p.introAt<0?0:p.clock-p.introAt,[_,L,q]=C.intro&&!t?(f=P)>=1.6?[1,1,1]:[v(c(f/1.6,0,1)),v(c(f/.6,0,1)),v(c((f-.15)/(1.6-.15),0,1))]:[1,1,1],G=p.cells[p.flip],D=p.cells[1-p.flip],[B,I]=p.glows;if(!G||!D||!B||!I)return;o.useProgram(r.program),o.uniform2f(r.uniforms.uGrid,k,A),o.uniform1f(r.uniforms.uTime,p.time),o.uniform1f(r.uniforms.uAmplitude,C.amplitude),o.uniform1f(r.uniforms.uFrequency,C.frequency),o.uniform1f(r.uniforms.uLevels,C.levels),o.uniform1f(r.uniforms.uDecay,t?0:C.persistence**(60*e)),o.uniform1f(r.uniforms.uReveal,_),o.uniform1f(r.uniforms.uRise,_<1?e/.22:1),o.uniform4f(r.uniforms.uSeed,F[0],F[1],F[2],F[3]),T(0,G.texture,r.uniforms.uPrevious),b(D,k,A),p.flip=1-p.flip,o.useProgram(u.program),o.uniform2f(u.uniforms.uSize,B.width,B.height),T(0,D.texture,u.uniforms.uContent),b(B,B.width,B.height);let U=Math.max(.6,B.height/48*C.bloomRadius);o.useProgram(i.program),o.uniform2f(i.uniforms.uSize,B.width,B.height),o.uniform1f(i.uniforms.uSigma,U),o.uniform2f(i.uniforms.uDirection,1,0),T(0,B.texture,i.uniforms.uSource),b(I,I.width,I.height),o.uniform2f(i.uniforms.uDirection,0,1),T(0,I.texture,i.uniforms.uSource),b(B,B.width,B.height);let N=0,O=0,X=0,z=1;if(p.flipAt>=0){let e=p.clock-p.flipAt;if(!p.flipped&&e>=.22&&(p.flipped=!0,p.channel+=1),e>=.8)p.flipAt=-1;else{let t=e/.8;N=t<.5?4*t*t*t:1-(-2*t+2)**3/2,O=.6*Math.sin(Math.PI*c(e/.5,0,1)),X=.75*Math.sin(Math.PI*c(e/.55,0,1)),z=1-.3*Math.sin(Math.PI*t)}}o.useProgram(l.program);let V=l.uniforms;T(0,D.texture,V.uContent),T(1,B.texture,V.uGlow),o.uniform2f(V.uGrid,k,A),o.uniform2f(V.uResolution,p.width,p.height),o.uniform1f(V.uPixel,p.pixel),o.uniform1f(V.uTime,t?0:p.clock),o.uniform3f(V.uColor,C.ink[0],C.ink[1],C.ink[2]);let W=C.paper??[0,0,0];o.uniform3f(V.uBackground,W[0],W[1],W[2]),o.uniform1f(V.uOpaque,+!!C.paper),o.uniform1f(V.uLight,+!!C.lightMode),o.uniform1f(V.uLines,C.lines),o.uniform1f(V.uScanline,C.scanline),o.uniform1f(V.uCurve,C.curve),o.uniform1f(V.uCorners,C.corners),o.uniform1i(V.uMaskType,C.mask),o.uniform1f(V.uMask,C.maskStrength),o.uniform1f(V.uBloom,C.bloom),o.uniform1f(V.uBrightness,C.brightness),o.uniform1f(V.uNoise,C.noise),o.uniform1f(V.uFlicker,t?0:C.flicker),o.uniform1f(V.uInterference,C.interference),o.uniform1f(V.uVignette,C.vignette),o.uniform1f(V.uShift,C.rgbShift),o.uniform1f(V.uWarm,L),o.uniform1f(V.uFocus,q),o.uniform1f(V.uStatic,X),o.uniform1f(V.uRoll,N),o.uniform1f(V.uTear,O),o.uniform1f(V.uGain,z),o.uniform4f(V.uMagnet,p.magnet[0],1-p.magnet[1],p.magnet[4]*C.mouseStrength*2,.24),o.uniform1f(V.uPurity,+(C.mask>0)),b(null,p.width,p.height)})(f,s))},R=t=>{let o=e.getBoundingClientRect();return{x:(t.clientX-o.left)/Math.max(o.width,1),y:(t.clientY-o.top)/Math.max(o.height,1),inside:t.clientX>=o.left&&t.clientX<=o.right&&t.clientY>=o.top&&t.clientY<=o.bottom}},S=e=>{let t=R(e);t.inside&&(0===p.magnetGoal&&p.magnet[4]<.02&&(p.magnet[0]=t.x,p.magnet[1]=t.y,p.magnet[2]=0,p.magnet[3]=0),p.pointer=[t.x,t.y]),p.magnetGoal=+!!t.inside},C=()=>{p.magnetGoal=0},k=e=>{if(!(!Q.current.changeOnClick||0!==e.button||e.target instanceof Element&&e.target.closest('a, button, input, textarea, select, label, [role="button"]'))&&R(e).inside){if(M()){p.channel+=1;return}p.flipAt>=0||(p.flipAt=p.clock,p.flipped=!1)}},A=e=>{e.preventDefault(),p.lost=!0},F=new IntersectionObserver(e=>{p.visible=e.some(e=>e.isIntersecting)});F.observe(e);let P=new ResizeObserver(()=>{p.quiet=0});return P.observe(e),y(),window.addEventListener("pointermove",S,{passive:!0}),window.addEventListener("pointerdown",k),document.documentElement.addEventListener("pointerleave",C),t.addEventListener("webglcontextlost",A),p.raf=requestAnimationFrame(E),()=>{cancelAnimationFrame(p.raf),F.disconnect(),P.disconnect(),window.removeEventListener("pointermove",S),window.removeEventListener("pointerdown",k),document.documentElement.removeEventListener("pointerleave",C),t.removeEventListener("webglcontextlost",A),p.cells.forEach(e=>w(o,e)),p.glows.forEach(e=>w(o,e)),[r,u,i,l].forEach(e=>o.deleteProgram(e.program)),o.deleteBuffer(d),o.deleteVertexArray(h),o.getExtension("WEBGL_lose_context")?.loseContext(),t.remove()}},[]),(0,r.jsx)("div",{ref:K,className:["relative h-full w-full overflow-hidden",H].filter(Boolean).join(" "),style:j})}}}]);