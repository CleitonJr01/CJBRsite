"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[824],{7824:(e,t,l)=>{l.r(t),l.d(t,{default:()=>c});var i=l(243),a=l(531);let o={lines:0,dashed:1,dots:2,crosses:3},r={linear:e=>e,smooth:e=>e*e*(3-2*e),sharp:e=>e*e*e},n=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,f=`#version 300 es
precision highp float;
precision highp int;

uniform vec2 uResolution;
uniform vec2 uOffset;
uniform float uCellSize;
uniform sampler2D uState;
uniform ivec2 uCells;
uniform vec3 uColor;
uniform vec3 uGridColor;
uniform float uLineWidth;
uniform float uMaxOpacity;
uniform float uFillOpacity;
uniform float uGridOpacity;
uniform float uCellRadius;
uniform float uCellGap;
uniform int uGridStyle;
uniform vec2 uMouse;
uniform float uRadius;
uniform float uSpotlight;
uniform float uPresence;
uniform float uEdgeFade;
uniform float uReveal;

out vec4 outColor;

float level(vec2 cell) {
  if (cell.x < 0.0 || cell.y < 0.0 || cell.x >= float(uCells.x) || cell.y >= float(uCells.y)) return 0.0;
  float v = texelFetch(uState, ivec2(cell), 0).r;
  return v * v * (3.0 - 2.0 * v);
}

float line(float d, float width) {
  float w = max(width, 1.0);
  return clamp(w * 0.5 + 0.5 - d, 0.0, 1.0) * (width / w);
}

float roundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 pos = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 g = (pos - uOffset) / uCellSize;
  vec2 cell = floor(g);
  vec2 f = g - cell;
  vec2 edge = min(f, 1.0 - f) * uCellSize;

  float vx = line(edge.x, uLineWidth);
  float vy = line(edge.y, uLineWidth);
  if (uGridStyle == 1) {
    float dash = uCellSize / 6.0;
    vx *= step(0.5, fract((pos.y - uOffset.y) / dash + 0.25));
    vy *= step(0.5, fract((pos.x - uOffset.x) / dash + 0.25));
  } else if (uGridStyle == 2) {
    float r = max(uLineWidth * 1.25, 1.2);
    float d = length(edge);
    vx = clamp(r + 0.5 - d, 0.0, 1.0);
    vy = 0.0;
  } else if (uGridStyle == 3) {
    float arm = uCellSize * 0.1 + uLineWidth;
    vx *= step(edge.y, arm);
    vy *= step(edge.x, arm);
  }
  float mark = max(vx, vy);

  vec2 toMouse = pos - uMouse;
  float spot = exp(-dot(toMouse, toMouse) / max(uRadius * uRadius, 1.0) * 1.6) * uSpotlight * uPresence;

  vec2 center = uResolution * 0.5;
  float reach = length(center);
  float shown = smoothstep(uReveal * (reach + uCellSize * 2.0), uReveal * (reach + uCellSize * 2.0) - uCellSize * 2.0, length(pos - center));
  shown = uReveal >= 1.0 ? 1.0 : shown;

  float fade = 1.0;
  if (uEdgeFade > 0.0) {
    vec2 norm = pos / uResolution;
    vec2 a = clamp(norm / uEdgeFade, 0.0, 1.0);
    vec2 b = clamp((1.0 - norm) / uEdgeFade, 0.0, 1.0);
    vec2 sa = a * a * a * (a * (a * 6.0 - 15.0) + 10.0);
    vec2 sb = b * b * b * (b * (b * 6.0 - 15.0) + 10.0);
    fade = sa.x * sa.y * sb.x * sb.y;
  }

  float own = level(cell);
  float gridAlpha = mark * min(uGridOpacity + spot * 0.45, 1.0) * fade * shown;
  float litAlpha = 0.0;
  float fillAlpha = 0.0;

  if (uCellGap <= 0.0 && uCellRadius <= 0.0) {
    vec2 side = step(0.5, f) * 2.0 - 1.0;
    float nx = level(cell + vec2(side.x, 0.0));
    float ny = level(cell + vec2(0.0, side.y));
    float nc = level(cell + side);
    float ex = max(own, nx);
    float ey = max(own, ny);
    float joint = max(max(ex, ey), nc);
    float lit;
    if (uGridStyle == 2) lit = vx * joint;
    else if (uGridStyle == 3) lit = max(vx * (edge.y < uLineWidth ? joint : ex), vy * (edge.x < uLineWidth ? joint : ey));
    else lit = max(vx * (edge.y < uLineWidth ? joint : ex), vy * (edge.x < uLineWidth ? joint : ey));
    litAlpha = lit * uMaxOpacity;
    fillAlpha = own * uFillOpacity;
  } else if (own > 0.0) {
    vec2 local = (f - 0.5) * uCellSize;
    float halfSize = uCellSize * 0.5 - max(uCellGap, 0.0);
    float radius = min(uCellRadius, halfSize);
    float sd = roundBox(local, vec2(halfSize), radius);
    float inside = clamp(0.5 - sd, 0.0, 1.0);
    float border = line(abs(sd + uLineWidth * 0.5), uLineWidth) * inside;
    litAlpha = border * own * uMaxOpacity;
    fillAlpha = inside * own * uFillOpacity;
  }
  litAlpha *= fade;
  fillAlpha *= fade;

  float cellAlpha = clamp(max(litAlpha, fillAlpha), 0.0, 1.0);
  float alpha = cellAlpha + gridAlpha * (1.0 - cellAlpha);
  vec3 premul = uColor * cellAlpha + uGridColor * gridAlpha * (1.0 - cellAlpha);
  outColor = vec4(premul, alpha);
}`,u=(e,t,l)=>Math.min(l,Math.max(t,e)),h=(e,t,l)=>{let i=e.createShader(t);return i?(e.shaderSource(i,l),e.compileShader(i),e.getShaderParameter(i,e.COMPILE_STATUS))?i:(e.deleteShader(i),null):null},d=new Map,s=e=>{let t,l,i=String(e),a=d.get(i);if(a)return a;let o=((3===(t=String(e||"#ffffff").replace("#","").trim()).length||4===t.length)&&(t=t.slice(0,3).split("").map(e=>e+e).join("")),Number.isNaN(l=parseInt(t.slice(0,6),16))?[1,1,1]:[(l>>16&255)/255,(l>>8&255)/255,(255&l)/255]);return d.size>64&&d.clear(),d.set(i,o),o},c=({cellSize:e=60,color:t,gridColor:l,radius:d=140,falloff:c="smooth",highlight:m="area",holdTime:p=400,fadeDuration:x=800,lineWidth:v=1,maxOpacity:g=1,fillOpacity:y=.06,gridOpacity:M=.08,gridStyle:E="lines",cellRadius:w=0,cellGap:S=0,spotlight:R=.6,clickPulse:T=!0,pulseSpeed:A=600,ambient:C=0,edgeFade:_=.2,intro:b=!0,lightMode:F=!1,dpr:L,children:O,className:G="",style:z})=>{let P=(0,a.useRef)(null),X=(0,a.useRef)(null),U=(0,a.useRef)(null),D=F?"#18181b":"#ffffff",N={cellSize:Math.max(8,e),color:t||D,gridColor:l||D,radius:Math.max(1,d),falloff:c,highlight:m,holdTime:Math.max(0,p),fadeDuration:Math.max(16,x),lineWidth:Math.max(.25,v),maxOpacity:u(g,0,1),fillOpacity:u(y,0,1),gridOpacity:u(M,0,1),gridStyle:o[E]??0,cellRadius:Math.max(0,w),cellGap:Math.max(0,S),spotlight:u(R,0,1),clickPulse:T,pulseSpeed:Math.max(1,A),ambient:u(C,0,1),edgeFade:u(_,0,.5),intro:b,dpr:L},I=(0,a.useRef)(N);return I.current=N,(0,a.useEffect)(()=>{let e=P.current,t=X.current,l=t?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!e||!t||!l)return;let i=(e=>{let t=h(e,e.VERTEX_SHADER,n),l=h(e,e.FRAGMENT_SHADER,f),i=e.createProgram();if(!t||!l||!i)return null;if(e.attachShader(i,t),e.attachShader(i,l),e.linkProgram(i),e.deleteShader(t),e.deleteShader(l),!e.getProgramParameter(i,e.LINK_STATUS))return e.deleteProgram(i),null;let a={},o=e.getProgramParameter(i,e.ACTIVE_UNIFORMS);for(let t=0;t<o;t++){let l=e.getActiveUniform(i,t);l&&(a[l.name]=e.getUniformLocation(i,l.name))}return{program:i,uniforms:a}})(l);if(!i)return;let a=i.uniforms,o=l.createVertexArray(),d=l.createTexture();l.bindTexture(l.TEXTURE_2D,d),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.NEAREST),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MAG_FILTER,l.NEAREST),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_S,l.CLAMP_TO_EDGE),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_T,l.CLAMP_TO_EDGE),l.pixelStorei(l.UNPACK_ALIGNMENT,1);let c=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,m={width:1,height:1,ratio:1,cellSize:0},p={cols:0,rows:0,offX:0,offY:0},x={x:0,y:0,inside:!1},v={x:0,y:0},g=[],y=new Float32Array(0),M=new Float32Array(0),E=new Float32Array(0),w=new Float32Array(0),S=new Uint8Array(0),R=0,T=0,A=I.current.intro&&!c?0:1,C=0,_=0,b=!0,F=!0,L=()=>{let i=I.current;m.width=Math.max(1,e.clientWidth),m.height=Math.max(1,e.clientHeight),m.ratio=Math.min(i.dpr||window.devicePixelRatio||1,2),t.width=Math.max(1,Math.round(m.width*m.ratio)),t.height=Math.max(1,Math.round(m.height*m.ratio));let a=i.cellSize,o=Math.ceil(m.width/a)+1,r=Math.ceil(m.height/a)+1,n=o!==p.cols||r!==p.rows||a!==m.cellSize;p.cols=o,p.rows=r,p.offX=(m.width-o*a)/2,p.offY=(m.height-r*a)/2,m.cellSize=a,n&&(y=new Float32Array(o*r),M=new Float32Array(o*r),E=new Float32Array(o*r),w=new Float32Array(o*r).fill(-1e9),S=new Uint8Array(o*r),l.bindTexture(l.TEXTURE_2D,d),l.texImage2D(l.TEXTURE_2D,0,l.R8,o,r,0,l.RED,l.UNSIGNED_BYTE,S)),F=!0},O=(e,t)=>{t>E[e]&&(E[e]=t),w[e]=T},G=()=>{let e=I.current,r=m.ratio;if(l.viewport(0,0,t.width,t.height),l.clearColor(0,0,0,0),l.clear(l.COLOR_BUFFER_BIT),l.useProgram(i.program),l.bindVertexArray(o),l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,d),F){for(let e=0;e<y.length;e++)S[e]=Math.round(255*u(Math.max(y[e],M[e]),0,1));l.texSubImage2D(l.TEXTURE_2D,0,0,0,p.cols,p.rows,l.RED,l.UNSIGNED_BYTE,S),F=!1}let n=e.lineWidth*r,f=.5*(Math.round(n)%2==1);l.uniform1i(a.uState,0),l.uniform2f(a.uResolution,t.width,t.height),l.uniform2f(a.uOffset,Math.round(p.offX*r)+f,Math.round(p.offY*r)+f),l.uniform1f(a.uCellSize,e.cellSize*r),l.uniform2i(a.uCells,p.cols,p.rows),l.uniform3fv(a.uColor,s(e.color)),l.uniform3fv(a.uGridColor,s(e.gridColor)),l.uniform1f(a.uLineWidth,n),l.uniform1f(a.uMaxOpacity,e.maxOpacity),l.uniform1f(a.uFillOpacity,e.fillOpacity),l.uniform1f(a.uGridOpacity,e.gridOpacity),l.uniform1f(a.uCellRadius,e.cellRadius*r),l.uniform1f(a.uCellGap,e.cellGap*r),l.uniform1i(a.uGridStyle,e.gridStyle),l.uniform2f(a.uMouse,v.x*r,v.y*r),l.uniform1f(a.uRadius,e.radius*r),l.uniform1f(a.uSpotlight,e.spotlight),l.uniform1f(a.uPresence,R),l.uniform1f(a.uEdgeFade,e.edgeFade),l.uniform1f(a.uReveal,A>=1?1:1-Math.pow(1-A,2.2)),l.drawArrays(l.TRIANGLES,0,3),l.bindVertexArray(null)},z=e=>{if(C=0,!b||document.hidden)return;let t=I.current,l=_?u((e-_)/1e3,0,.05):1/60;_=e,T+=l,A<1&&(A=Math.min(1,A+l/1.4));let i=1-Math.exp(-l/.07);v.x+=(x.x-v.x)*i,v.y+=(x.y-v.y)*i;let a=+!!x.inside;if(R+=(a-R)*(1-Math.exp(-l/.25)),t.ambient>0&&!c&&y.length){let e=t.ambient*l*y.length*.04,i=Math.floor(e)+ +(Math.random()<e%1);for(;i-- >0;)O(Math.floor(Math.random()*y.length),.25+.45*Math.random())}g.length?(e=>{let t=e.cellSize,l=.6*t,i=1.4*t,a=Math.hypot(m.width,m.height);M.fill(0);for(let o=g.length-1;o>=0;o--){let r=g[o],n=(T-r.t0)*e.pulseSpeed;if(n-2*i>a){g.splice(o,1);continue}if(n<0)continue;let f=r.strength*Math.pow(Math.max(0,1-n/(a+i)),.6),u=n+2*l,h=Math.max(0,Math.floor((r.x-u-p.offX)/t)),d=Math.min(p.cols-1,Math.floor((r.x+u-p.offX)/t)),s=Math.max(0,Math.floor((r.y-u-p.offY)/t)),c=Math.min(p.rows-1,Math.floor((r.y+u-p.offY)/t));for(let e=s;e<=c;e++)for(let a=h;a<=d;a++){let o=p.offX+a*t+t/2,u=p.offY+e*t+t/2,h=Math.hypot(o-r.x,u-r.y)-n;if(h>2*l||h<-(2*i))continue;let d=h>0?h/l:h/i,s=f*Math.exp(-d*d),c=e*p.cols+a;s>M[c]&&(M[c]=s)}}F=!0})(t):M.length&&M.some(e=>e>0)&&(M.fill(0),F=!0);let o=t.holdTime/1e3,r=l/(t.fadeDuration/1e3),n=1-Math.exp(-l/.045),f=g.length>0||A<1||Math.abs(R-a)>.002;for(let e=0;e<y.length;e++){let t=E[e];if(t<=0&&y[e]<=0)continue;T-w[e]>o&&(t=Math.max(0,t-r)),E[e]=t;let l=y[e],i=t>l?l+(t-l)*n:t;y[e]=i<.002?0:i,y[e]!==l&&(F=!0),(y[e]>0||E[e]>0)&&(f=!0)}Math.abs(v.x-x.x)+Math.abs(v.y-x.y)>.05&&R>.002&&(f=!0),t.ambient>0&&!c&&(f=!0),G(),f&&(C=requestAnimationFrame(z))};function D(){C||!b||document.hidden||(_=0,C=requestAnimationFrame(z))}let N=t=>{let l=e.getBoundingClientRect(),i=t.clientX-l.left,a=t.clientY-l.top;return{x:i,y:a,inside:i>=0&&a>=0&&i<=l.width&&a<=l.height}},W=e=>{let{x:t,y:l,inside:i}=N(e),a=x.inside;if(x.inside=i,!i){a&&D();return}x.x=t,x.y=l,a||(v.x=t,v.y=l),((e,t)=>{let l=I.current,i=l.cellSize;if("cell"===l.highlight){let l=Math.floor((e-p.offX)/i),a=Math.floor((t-p.offY)/i);l>=0&&a>=0&&l<p.cols&&a<p.rows&&O(a*p.cols+l,1);return}let a=l.radius,o=r[l.falloff]??r.linear,n=Math.max(0,Math.floor((e-a-p.offX)/i)),f=Math.min(p.cols-1,Math.floor((e+a-p.offX)/i)),u=Math.max(0,Math.floor((t-a-p.offY)/i)),h=Math.min(p.rows-1,Math.floor((t+a-p.offY)/i));for(let l=u;l<=h;l++)for(let r=n;r<=f;r++){let n=Math.hypot(p.offX+r*i+i/2-e,p.offY+l*i+i/2-t);if(n>a)continue;let f=o(1-n/a);f>0&&O(l*p.cols+r,f)}})(t,l),D()},Y=e=>{let t=I.current,{x:l,y:i,inside:a}=N(e);a&&t.clickPulse&&!c&&(g.push({x:l,y:i,t0:T,strength:1}),D())},j=()=>{x.inside=!1,D()},k=()=>D(),B=new ResizeObserver(()=>{L(),G(),D()});B.observe(e);let V=new IntersectionObserver(e=>{(b=e.some(e=>e.isIntersecting))&&D()});return V.observe(e),window.addEventListener("pointermove",W,{passive:!0}),window.addEventListener("pointerdown",Y,{passive:!0}),document.documentElement.addEventListener("pointerleave",j),document.addEventListener("visibilitychange",k),L(),A<1&&g.push({x:m.width/2,y:m.height/2,t0:.15,strength:.6}),G(),D(),U.current=()=>{I.current.cellSize!==m.cellSize&&L(),F=!0,G(),D()},()=>{cancelAnimationFrame(C),U.current=null,B.disconnect(),V.disconnect(),window.removeEventListener("pointermove",W),window.removeEventListener("pointerdown",Y),document.documentElement.removeEventListener("pointerleave",j),document.removeEventListener("visibilitychange",k),l.deleteTexture(d),l.deleteVertexArray(o),l.deleteProgram(i.program),t.isConnected||l.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,a.useEffect)(()=>{U.current?.()}),(0,i.jsxs)("div",{ref:P,className:["relative h-full w-full overflow-hidden",G].filter(Boolean).join(" "),style:z,children:[(0,i.jsx)("canvas",{ref:X,className:"pointer-events-none absolute inset-0 block h-full w-full","aria-hidden":"true"}),O?(0,i.jsx)("div",{className:"relative h-full w-full",children:O}):null]})}}}]);