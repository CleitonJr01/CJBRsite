"use strict";(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[370],{5370:(e,t,r)=>{r.r(t),r.d(t,{default:()=>d});var a=r(3180),n=r(4592);let o="ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$&*()-_+=/[]{};:<>.,0123456789",l="ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, Consolas, 'Liberation Mono', monospace",i=["#ffffff","#61dca3"],s=["#18181b","#0f9f6e"],c=`#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,u=`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uAtlas;
uniform sampler2D uState;
uniform ivec2 uCell;
uniform ivec2 uGrid;
uniform int uAtlasColumns;
uniform vec2 uResolution;
uniform vec2 uOrigin;
uniform vec3 uBase;
uniform float uBaseOpacity;
uniform vec3 uColors[8];
uniform float uEdge;
uniform float uCenter;
uniform vec2 uPointer;
uniform float uRadius;
uniform float uPresence;
uniform float uReveal;
uniform float uTime;
uniform float uFlow;
uniform float uFlowScale;
uniform vec4 uBackground;
out vec4 outColor;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 w = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, w.x), mix(c, d, w.x), w.y);
}

float smoother(float x) {
  x = clamp(x, 0.0, 1.0);
  return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y) - uOrigin;
  ivec2 q = ivec2(floor(frag));
  ivec2 cell = q / uCell;
  vec4 color = vec4(0.0);
  if (all(greaterThanEqual(q, ivec2(0))) && all(lessThan(cell, uGrid))) {
    vec4 state = texelFetch(uState, cell, 0);
    int glyph = int(state.r * 255.0 + 0.5);
    ivec2 texel = ivec2(glyph % uAtlasColumns, glyph / uAtlasColumns) * uCell + (q - cell * uCell);
    float coverage = texelFetch(uAtlas, texel, 0).a;
    if (coverage > 0.0) {
      vec2 center = vec2(cell * uCell) + vec2(uCell) * 0.5 + uOrigin;
      float mask = 1.0;
      if (uEdge > 0.0) {
        vec2 edge = min(center, uResolution - center) / uEdge;
        mask = smoother(edge.x) * smoother(edge.y);
      }
      if (uCenter > 0.0) {
        vec2 room = max(abs(center - uResolution * 0.5) - uResolution * vec2(0.3, 0.24), 0.0);
        float soft = min(uResolution.x, uResolution.y) * 0.24;
        mask *= 1.0 - uCenter * (1.0 - smoother(length(room) / soft));
      }
      float seed = hash(vec2(cell) + 17.0);
      float rest = state.g * uBaseOpacity * (0.8 + 0.2 * sin(uTime * (0.5 + 1.2 * seed) + seed * 40.0));
      if (uFlow > 0.0) {
        vec2 p = center / uFlowScale;
        float n = 0.65 * noise(p + vec2(uTime * 0.05, uTime * 0.03)) + 0.35 * noise(p * 2.03 - vec2(uTime * 0.04, -uTime * 0.06));
        rest *= mix(1.0, 0.1 + 1.7 * smoothstep(0.25, 0.8, n), uFlow);
      }
      if (uPresence > 0.0) {
        float d = length(center - uPointer) / uRadius;
        float f = clamp(1.0 - d * d, 0.0, 1.0);
        rest = mix(rest, max(rest, uReveal * step(0.004, state.g)), f * f * uPresence);
      }
      float heat = state.b;
      rest = min(rest, 1.0) * (1.0 - heat);
      vec3 tint = uColors[int(state.a * 255.0 + 0.5)];
      float weight = coverage * mask;
      color = vec4((uBase * rest + tint * heat) * weight, (rest + heat) * weight);
    }
  }
  outColor = color + uBackground * (1.0 - color.a);
}`,f=(e,t,r)=>Math.min(r,Math.max(t,e)),h=e=>{let t=f(e,0,1);return t*t*t*(t*(6*t-15)+10)},m=(e,t,r)=>{let a=e.createShader(t);return a?(e.shaderSource(a,r),e.compileShader(a),e.getShaderParameter(a,e.COMPILE_STATUS))?a:(e.deleteShader(a),null):null},d=({glitchColors:e,baseColor:t,characters:r=o,fontFamily:d=l,fontSize:g=14,spacing:M=.6,density:x=.9,baseOpacity:p=.16,glitchAmount:v=.5,speed:w=1,smooth:E=!0,interactive:y=!0,cursorRadius:T=140,clickEffect:A="tear",flow:R=.5,edgeFade:F=0,centerFade:_=0,intro:b=!0,lightMode:C=!1,backgroundColor:S,dpr:P,className:D="",style:I,...U})=>{let X=(0,n.useRef)(null),B=(0,n.useRef)(null),L=(0,n.useRef)(null),k={colors:((Array.isArray(e)&&e.length?e:null)||(C?s:i)).slice(0,8),baseColor:t||(C?"#18181b":"#ffffff"),characters:r||o,fontFamily:d||l,fontSize:f(g,6,96),spacing:f(M,0,2),density:f(x,0,1),baseOpacity:f(p,0,1),glitchAmount:f(v,0,1),speed:Math.max(0,w),smooth:E,interactive:y,cursorRadius:Math.max(0,T),clickEffect:A,flow:f(R,0,1),edgeFade:f(F,0,.5),centerFade:f(_,0,1),intro:b,backgroundColor:S,dpr:P},N=(0,n.useRef)(k);return N.current=k,(0,n.useEffect)(()=>{let e=X.current,t=B.current,r=t?.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1});if(!e||!t||!r)return;let a=(e=>{let t=m(e,e.VERTEX_SHADER,c),r=m(e,e.FRAGMENT_SHADER,u),a=e.createProgram();if(!t||!r||!a)return null;if(e.attachShader(a,t),e.attachShader(a,r),e.linkProgram(a),e.deleteShader(t),e.deleteShader(r),!e.getProgramParameter(a,e.LINK_STATUS))return e.deleteProgram(a),null;let n={},o=e.getProgramParameter(a,e.ACTIVE_UNIFORMS);for(let t=0;t<o;t++){let r=e.getActiveUniform(a,t);if(!r)continue;let o=r.name.replace(/\[0\]$/,"");n[o]=e.getUniformLocation(a,o)}return{program:a,uniforms:n}})(r);if(!a)return;let n=a.uniforms,o=r.createVertexArray(),l=()=>{let e=r.createTexture();return r.bindTexture(r.TEXTURE_2D,e),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.NEAREST),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE),e},i=l(),s=l(),d=r.getParameter(r.MAX_TEXTURE_SIZE),g=document.createElement("canvas"),M=g.getContext("2d"),x=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});if(!M)return;let p=new Map,v=e=>{let t=String(e),r=p.get(t);if(r)return r;let a=[1,1,1];if(x){x.clearRect(0,0,1,1),x.fillStyle="#ffffff",x.fillStyle=t,x.fillRect(0,0,1,1);let[e,r,n]=x.getImageData(0,0,1,1).data;a=[e/255,r/255,n/255]}return p.set(t,a),a},w=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1,E={width:1,height:1,ratio:1},y={cols:0,rows:0,cellW:0,cellH:0,originX:0,originY:0,atlasColumns:1},T={x:0,y:0,sx:0,sy:0,inside:!1,presence:0,stir:0,fresh:!0},A=[],R=new Float32Array(24),F=new Set,_=[0],b="",C="",S=1,P=0,D=new Uint8Array(0),I=new Float32Array(0),U=new Float32Array(0),k=new Float32Array(0),W=new Float32Array(0),G=new Float32Array(0),H=new Float32Array(0),O=new Float32Array(0),q=new Float32Array(0),Y=new Float32Array(0),V=new Int32Array(0),$=new Int32Array(0),z=0,j=N.current.intro&&!w,J=0,K=0,Z=-1,Q=0,ee=0,et=0,er=!0,ea=0,en=0,eo=!0,el=!0,ei=()=>_[Math.random()*_.length|0],es=()=>Math.random()*S|0,ec=(e,t=1)=>O[e]<N.current.density?Math.round(255*q[e]*t):0,eu=(e,t)=>{let r=Math.floor((e-y.originX)/y.cellW),a=Math.floor((t-y.originY)/y.cellH);return r<0||a<0||r>=y.cols||a>=y.rows?-1:a*y.cols+r},ef=(e,t,r,a,n,o=0)=>{if(V[e]<0){V[e]=z,$[z++]=e,I[e]=0,k[e]=r,U[e]=t,W[e]=a,G[e]=0,H[e]=o,D[4*e+3]=n;return}I[e]<.15&&(D[4*e+3]=n),U[e]=k[e]>0?Math.max(U[e],t):t,k[e]=Math.max(k[e],r),W[e]=Math.max(W[e],a),H[e]=Math.min(H[e],o)},eh=e=>{let t=$[e],r=$[--z];$[e]=r,V[r]=e,V[t]=-1,I[t]=0,D[4*t+2]=0},em=(e,t,r,a)=>1.4*(.3*Math.min(1,1.6*Math.hypot((e+.5)/r-.5,.8*((t+.5)/a-.5)))+.7*Math.random()**1.3),ed=()=>{let e=Math.ceil(t.width/y.cellW)+1,a=Math.ceil(t.height/y.cellH)+1;if(y.originX=Math.floor((t.width-e*y.cellW)/2),y.originY=Math.floor((t.height-a*y.cellH)/2),e===y.cols&&a===y.rows)return;let n=e*a,o=new Uint8Array(4*n),l=new Float32Array(n),i=new Float32Array(n),c=new Float32Array(n),u=Math.floor((y.cols-e)/2),f=Math.floor((y.rows-a)/2);for(let t=0;t<a;t++)for(let r=0;r<e;r++){let n=t*e+r,s=r+u,h=t+f;if(s>=0&&h>=0&&s<y.cols&&h<y.rows){let e=h*y.cols+s;o[4*n]=D[4*e],o[4*n+1]=D[4*e+1],l[n]=O[e],i[n]=q[e],c[n]=Y[e]}else o[4*n]=ei(),l[n]=Math.random(),i[n]=.55+.45*Math.random(),c[n]=j?em(r,t,e,a):-1}y.cols=e,y.rows=a,P=n,D=o,O=l,q=i,Y=c,I=new Float32Array(n),U=new Float32Array(n),k=new Float32Array(n),W=new Float32Array(n),G=new Float32Array(n),H=new Float32Array(n),V=new Int32Array(n).fill(-1),$=new Int32Array(n),z=0,A.length=0;for(let e=0;e<n;e++)D[4*e+1]=Y[e]>=0?0:ec(e);Z=N.current.density,r.bindTexture(r.TEXTURE_2D,s),r.texImage2D(r.TEXTURE_2D,0,r.RGBA8,e,a,0,r.RGBA,r.UNSIGNED_BYTE,D),er=!1},eg=()=>{let e,t,a,n,o,l,s,c,u,f,h,m,x,p,v,w=N.current,T=`${w.fontSize*E.ratio}|${w.fontFamily}|${w.spacing}|${w.characters}`;if(T===b)return;b=T;let{resized:A,charsChanged:R}=(t=(e=N.current).fontSize*E.ratio,a=`${t}px ${e.fontFamily}`,o=Array.from(new Set(n=Array.from(e.characters))).slice(0,256),M.font=a,l=1,o.forEach(e=>{l=Math.max(l,M.measureText(e).width)}),s=M.measureText("M"),c=Math.max(2,Math.ceil(l+t*e.spacing)),u=Math.max(2,Math.ceil(t*(.95+e.spacing))),g.width=(f=Math.max(1,Math.min(o.length,Math.floor(d/c))))*c,g.height=Math.ceil(o.length/f)*u,M.font=a,M.textAlign="center",M.textBaseline="alphabetic",M.fillStyle="#ffffff",h=u/2+(s.actualBoundingBoxAscent-s.actualBoundingBoxDescent)/2,o.forEach((e,t)=>{M.fillText(e,t%f*c+c/2,Math.floor(t/f)*u+h)}),r.bindTexture(r.TEXTURE_2D,i),r.texImage2D(r.TEXTURE_2D,0,r.RGBA,r.RGBA,r.UNSIGNED_BYTE,g),m=new Map(o.map((e,t)=>[e,t])),p=(x=n.map(e=>m.get(e)).filter(e=>void 0!==e)).length!==_.length||x.some((e,t)=>e!==_[t]),_=x.length?x:[0],v=c!==y.cellW||u!==y.cellH,y.cellW=c,y.cellH=u,y.atlasColumns=f,!F.has(a)&&document.fonts?.load&&(F.add(a),document.fonts.load(a,e.characters).then(()=>{el&&(b="",ep())}).catch(()=>{})),{resized:v,charsChanged:p});if((A||!y.cols)&&ed(),R){for(let e=0;e<P;e++)D[4*e]=ei();er=!0}},eM=e=>{A.length<48&&A.push({carry:0,after:0,wiggle:0,branch:0,...e})},ex=e=>{if(ea=0,ev&&(ev=!1,ew()),!eo||document.hidden)return;let l=N.current,c=en?f((e-en)/1e3,5e-4,.05):1/60;if(en=e,J+=c,w||(K+=c*l.speed),eg(),(()=>{let e=N.current,t=e.colors.join(",");if(t!==C){C=t,S=Math.max(1,e.colors.length);for(let t=0;t<8;t++){let r=v(e.colors[Math.min(t,S-1)]??"#ffffff");R[3*t]=r[0],R[3*t+1]=r[1],R[3*t+2]=r[2]}for(let e=0;e<P;e++)D[4*e+3]>=S&&(D[4*e+3]=es());er=!0}})(),l.density!==Z){Z=l.density;for(let e=0;e<P;e++)Y[e]<0&&(D[4*e+1]=ec(e));er=!0}let u=l.interactive&&T.inside&&!w?1:0;T.presence+=(u-T.presence)*(1-Math.exp(-c/.25)),.002>Math.abs(u-T.presence)&&(T.presence=u);let m=T.sx,d=T.sy,g=1-Math.exp(-c/.07);T.sx+=(T.x-T.sx)*g,T.sy+=(T.y-T.sy)*g;let M=Math.hypot(T.sx-m,T.sy-d)/E.ratio/c;if(T.stir+=(f(M/1400,0,1)-T.stir)*(1-Math.exp(-c/.12)),T.stir<.001&&(T.stir=0),(e=>{if(!j)return;let t=N.current,r=!1;for(let a=0;a<P;a++){let n=Y[a];if(n<0)continue;let o=J-n;if(o<0){r=!0;continue}o<e&&Math.random()<(O[a]<t.density?.45:.12)&&ef(a,.4+.5*Math.random(),.02,.35+.35*Math.random(),es());let l=t.smooth?h(o/.35):1;D[4*a+1]=ec(a,l),l>=1?Y[a]=-1:r=!0}er=!0,r||(j=!1)})(c),(e=>{let t=N.current;if(w||t.speed<=0||!P)return;Q+=.2*P*t.speed*e;let r=Math.min(P,0|Q);for(Q-=r;r-- >0;){let e=Math.random()*P|0;V[e]<0&&(D[4*e]=ei(),er=!0)}let a=Math.max(t.speed,.2);ee+=P*t.glitchAmount**1.6*.1*t.speed*e;let n=Math.min(P,0|ee);for(ee-=n;n-- >0;){let e=Math.random()*P|0,t=es(),r=.45+.55*Math.random(),n=(.04+.26*Math.random())/a,o=(.45+.6*Math.random())/a,l=Math.random();if(l<.24){let i=e%y.cols,s=l<.015,c=Math.min(y.cols-i,s?10+(24*Math.random()|0):2+(7*Math.random()|0)),u=(s?.012:.028)/a;for(let a=0;a<c;a++)ef(e+a,r,n,o,t,a*u)}else ef(e,r,n,o,t)}})(c),(e=>{let t=N.current;if(T.presence<.02||w||!P)return;let r=t.cursorRadius*E.ratio;if(r<1)return;let a=Math.max(0,Math.floor((T.sx-r-y.originX)/y.cellW)),n=Math.min(y.cols-1,Math.floor((T.sx+r-y.originX)/y.cellW)),o=Math.max(0,Math.floor((T.sy-r-y.originY)/y.cellH)),l=Math.min(y.rows-1,Math.floor((T.sy+r-y.originY)/y.cellH)),i=T.presence*(3+9*T.stir)*e;for(let e=o;e<=l;e++){let t=(y.originY+(e+.5)*y.cellH-T.sy)/r;for(let o=a;o<=n;o++){let a=(y.originX+(o+.5)*y.cellW-T.sx)/r,n=a*a+t*t;if(n>=1)continue;let l=e*y.cols+o;V[l]<0&&Math.random()<(1-n)*(1-n)*i&&(D[4*l]=ei(),er=!0)}}let s=Math.PI*r*r/(y.cellW*y.cellH),c=Math.min(512,0|(et+=s*T.presence*(.15+4*T.stir)*e));for(et-=c;c-- >0;){let e=Math.random()*Math.PI*2,t=Math.sqrt(Math.random());if(Math.random()>(1-t*t)**2)continue;let a=eu(T.sx+Math.cos(e)*t*r,T.sy+Math.sin(e)*t*r);a<0||ef(a,(.3+.7*Math.random())*(.45+.55*T.stir),.02+.08*Math.random(),.35+.4*Math.random(),es())}})(c),(e=>{for(let t=A.length-1;t>=0;t--){let r=A[t];if(r.after>0){r.after-=e;continue}let a=Math.max(1,Math.abs(Math.cos(r.angle))*y.cellW+Math.abs(Math.sin(r.angle))*y.cellH*.6);for(r.carry+=r.speed*e;r.carry>=a&&r.life>0;){r.carry-=a,r.life-=a,r.angle+=(Math.random()-.5)*r.wiggle,r.x+=Math.cos(r.angle)*a,r.y+=Math.sin(r.angle)*a;let e=eu(r.x,r.y);if(e<0){r.life=0;break}let t=r.life/r.span;if(ef(e,.5+.5*t,.03+.05*Math.random(),.5+.5*t,r.color),r.branch&&Math.random()<r.branch){let e=.5>Math.random()?-1:1,t=r.life*(.45+.3*Math.random());eM({x:r.x,y:r.y,angle:r.angle+e*(.5+.5*Math.random()),life:t,span:r.span,speed:r.speed,wiggle:r.wiggle,color:r.color})}}r.life<=0&&A.splice(t,1)}})(c),(e=>{let t=N.current,r=Math.max(t.speed,.5),a=1-Math.exp(-e/.05);for(let n=0;n<z;){let o=$[n];if(H[o]>0){H[o]-=e,n++;continue}let l=I[o];if(k[o]>0?(k[o]-=e,l=t.smooth?l+(U[o]-l)*a:U[o]):l=t.smooth?l*Math.exp(-(4*e)/Math.max(W[o],.05)):0,l<.012&&k[o]<=0){eh(n),er=!0;continue}I[o]=l,G[o]-=e,G[o]<=0&&(D[4*o]=ei(),G[o]=(.045+.45*(1-l)*(1-l))*(.6+.8*Math.random())/r),D[4*o+2]=Math.round(255*l),er=!0,n++}})(c),r.viewport(0,0,t.width,t.height),r.disable(r.BLEND),r.useProgram(a.program),r.bindVertexArray(o),r.activeTexture(r.TEXTURE1),r.bindTexture(r.TEXTURE_2D,s),er&&(r.texSubImage2D(r.TEXTURE_2D,0,0,0,y.cols,y.rows,r.RGBA,r.UNSIGNED_BYTE,D),er=!1),r.uniform1i(n.uState,1),r.activeTexture(r.TEXTURE0),r.bindTexture(r.TEXTURE_2D,i),r.uniform1i(n.uAtlas,0),r.uniform2i(n.uCell,y.cellW,y.cellH),r.uniform2i(n.uGrid,y.cols,y.rows),r.uniform1i(n.uAtlasColumns,y.atlasColumns),r.uniform2f(n.uResolution,t.width,t.height),r.uniform2f(n.uOrigin,y.originX,y.originY),r.uniform3fv(n.uBase,v(l.baseColor)),r.uniform1f(n.uBaseOpacity,l.baseOpacity),r.uniform3fv(n.uColors,R),r.uniform1f(n.uEdge,l.edgeFade*Math.min(t.width,t.height)),r.uniform1f(n.uCenter,l.centerFade),r.uniform2f(n.uPointer,T.sx,T.sy),r.uniform1f(n.uRadius,Math.max(1,l.cursorRadius*E.ratio)),r.uniform1f(n.uPresence,T.presence),r.uniform1f(n.uReveal,Math.min(1,3.5*l.baseOpacity)),r.uniform1f(n.uTime,K),r.uniform1f(n.uFlow,l.flow),r.uniform1f(n.uFlowScale,.32*Math.max(t.width,t.height)),l.backgroundColor){let[e,t,a]=v(l.backgroundColor);r.uniform4f(n.uBackground,e,t,a,1)}else r.uniform4f(n.uBackground,0,0,0,0);r.drawArrays(r.TRIANGLES,0,3),!w&&l.speed>0||z>0||A.length>0||j||0!==T.presence&&1!==T.presence||T.stir>0?ea=requestAnimationFrame(ex):en=0};function ep(){ea||!eo||document.hidden||(ea=requestAnimationFrame(ex))}let ev=!1,ew=()=>{let r=N.current;E.width=Math.max(1,e.clientWidth),E.height=Math.max(1,e.clientHeight),E.ratio=Math.min(r.dpr||window.devicePixelRatio||1,2),t.width=Math.max(1,Math.round(E.width*E.ratio)),t.height=Math.max(1,Math.round(E.height*E.ratio)),eg(),y.cols&&ed()},eE=()=>{ev=!0,ep()},ey=t=>{let r=e.getBoundingClientRect(),a=t.clientX-r.left,n=t.clientY-r.top;T.inside=a>=0&&n>=0&&a<=r.width&&n<=r.height,T.x=a*E.ratio,T.y=n*E.ratio,(T.fresh||T.presence<.02)&&(T.sx=T.x,T.sy=T.y,T.fresh=!1)},eT=e=>{ey(e),ep()},eA=e=>{ey(e);let t=N.current;if(T.inside&&"none"!==t.clickEffect&&!w&&P){var r,a;let e;(e=eu(r=T.x,a=T.y))<0||(ef(e,1,.08,.8,es()),"burst"===N.current.clickEffect?((e,t)=>{let r=Math.min(E.width,E.height)*E.ratio,a=5+(3*Math.random()|0),n=Math.random()*Math.PI*2;for(let o=0;o<a;o++){let l=r*(.25+.3*Math.random());eM({x:e,y:t,angle:n+o/a*Math.PI*2+(Math.random()-.5)*.4,life:l,span:l,speed:(700+400*Math.random())*E.ratio,wiggle:.2,branch:.03,color:es()})}})(r,a):((e,t)=>{let r=eu(e,t);if(r<0)return;let a=Math.floor(r/y.cols),n=y.cols*y.cellW;for(let t=-2;t<=2;t++){let r=a+t;if(r<0||r>=y.rows)continue;let o=1-Math.abs(t)/3;if(0!==t&&Math.random()>.3+.6*o)continue;let l=es(),i=y.originY+(r+.5)*y.cellH,s=(Math.random()-.5)*6*y.cellW*(1-o);[0,Math.PI].forEach(r=>{let a=n*(.12+.5*o*(.4+.6*Math.random()));eM({x:e+s,y:i,angle:r,life:a,span:a,speed:(2200+1200*Math.random())*E.ratio,after:.035*Math.abs(t)+.03*Math.random(),color:l})})}})(r,a)),ep()}},eR=e=>{"mouse"!==e.pointerType&&(T.inside=!1)},eF=()=>{T.inside=!1,ep()},e_=()=>{en=0,ep()},eb=()=>{b="",ep()},eC=new ResizeObserver(eE);eC.observe(e);let eS=new IntersectionObserver(e=>{(eo=e.some(e=>e.isIntersecting))&&(en=0,ep())});return eS.observe(e),window.addEventListener("pointermove",eT,{passive:!0}),window.addEventListener("pointerdown",eA,{passive:!0}),window.addEventListener("pointerup",eR,{passive:!0}),window.addEventListener("pointercancel",eR,{passive:!0}),document.documentElement.addEventListener("pointerleave",eF),document.addEventListener("visibilitychange",e_),document.fonts?.addEventListener?.("loadingdone",eb),eE(),L.current=ep,()=>{el=!1,cancelAnimationFrame(ea),L.current=null,eC.disconnect(),eS.disconnect(),window.removeEventListener("pointermove",eT),window.removeEventListener("pointerdown",eA),window.removeEventListener("pointerup",eR),window.removeEventListener("pointercancel",eR),document.documentElement.removeEventListener("pointerleave",eF),document.removeEventListener("visibilitychange",e_),document.fonts?.removeEventListener?.("loadingdone",eb),r.deleteTexture(i),r.deleteTexture(s),r.deleteVertexArray(o),r.deleteProgram(a.program),t.isConnected||r.getExtension("WEBGL_lose_context")?.loseContext()}},[]),(0,n.useEffect)(()=>{L.current?.()}),(0,a.jsx)("div",{ref:X,className:["relative h-full w-full overflow-hidden",D].filter(Boolean).join(" "),style:I,...U,children:(0,a.jsx)("canvas",{ref:B,className:"absolute inset-0 block h-full w-full","aria-hidden":"true"})})}}}]);