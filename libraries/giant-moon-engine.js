/*!
RameshVerse Giant Moon Engine — shared by the gas and ice giant moon simulators (rameshverse.com)
(c) 2026 Ramesh. All rights reserved. Copying, republishing or redistributing this code, in whole or in part, without written permission is not allowed.

Every page calls  RVGiantMoonEngine(WORLD)  with its own data, text and painting code. Change something here and every one of those simulators gets it.
Needs, loaded before this file: three.js r128 and /libraries/sky-stars.js. Styles are in /libraries/giant-moon-engine.css.
*/
window.RVGiantMoonEngine = function(WORLD){
const PN = WORLD.name, PU = WORLD.name.toUpperCase();      // the planet's name, as written and in capitals
document.documentElement.style.setProperty('--planet', WORLD.color);

// the page's HUD (the same for every world)
document.body.insertAdjacentHTML('afterbegin', (function(W){ return `

<div id="loading">
  <div class="txt">INITIALIZING ${PU} SYSTEM</div>
  <div class="bar"><div class="fill"></div></div>
</div>

<div id="scanlines"></div>
<div id="vignette"></div>
<div class="corner tl"></div>
<div class="corner tr"></div>
<div class="corner bl"></div>
<div class="corner br"></div>

<div id="topbar">
  <a id="logo" href="/">‹ RAMESHVERSE</a>
  <div id="clock"></div>
</div>

<div id="top-controls">
  <div class="body-row" id="bodies-row"></div>
  <div class="body-row" id="cat-row"></div>
  <div class="body-row" id="cat-open-row"></div>
</div>

<div id="canvas-wrap"></div>
<div id="labels"></div>

<div id="panel">
  <div id="panel-head">
    <div id="panel-id">
      <div id="panel-acq"><i></i>TARGET LOCKED</div>
      <div id="panel-title"><div id="panel-name">—</div><div id="panel-tag"></div></div>
    </div>
    <div id="panel-close">&#10005;</div>
  </div>
  <div id="panel-body"></div>
</div>

<button class="btn" id="btn-info" aria-label="Show or hide the info panel">ⓘ INFO</button>

<div id="reticle"><span class="tick top"></span><span class="tick bot"></span><span class="tick l"></span><span class="tick r"></span></div>

<div id="tour-hl"></div>
<div id="tour">
  <div class="tn" id="tour-n"></div>
  <div class="tt" id="tour-t"></div>
  <div class="tb" id="tour-b"></div>
  <div class="tbtn">
    <button class="btn" id="tour-skip">SKIP TOUR</button>
    <button class="btn active" id="tour-next">NEXT ▸</button>
  </div>
</div>

<div id="surfcap" hidden></div>
<button class="btn" id="btn-exit-surf" hidden>✕ EXIT SURFACE VIEW</button>
<div id="surfnav" hidden>
  <label>GO TO <select id="surf-goto" class="btn" aria-label="Hop to another moon without leaving the surface view"></select></label>
  <label>LOOK AT <select id="surf-find" class="btn" aria-label="Point at ${W.name} or a moon, travelling to where it is above the horizon"></select></label>
  <div id="surf-ll" title="Where you stand on the moon"><label>LATITUDE <input type="range" id="surf-lat" min="-89" max="89" step="1" value="0" aria-label="Latitude"><b id="surf-lat-val"></b></label><label>LONGITUDE <input type="range" id="surf-lon" min="-180" max="180" step="1" value="0" aria-label="Longitude"><b id="surf-lon-val"></b></label></div>
  <div id="surf-time"><button class="btn" id="surf-pause">PAUSE</button><span>SPEED</span><input type="range" id="surf-speed" min="0" max="100" step="0.01" value="40" aria-label="Time speed"><b id="surf-speed-val"></b><button class="btn" id="surf-face" title="Turn back to ${W.name}">◎ FACE ${PU}</button><button class="btn" id="surf-now" title="Jump back to today">NOW</button></div>
</div>

<div id="toast"></div>

<div id="hint">DRAG TO ROTATE · SCROLL / PINCH TO ZOOM · CLICK A MOON TO FLY TO IT
  <span class="keys"><kbd>←</kbd><kbd>→</kbd>STEP THROUGH MOONS &nbsp; <kbd>SPACE</kbd>PAUSE &nbsp; <kbd>R</kbd>REVERSE &nbsp; <kbd>O</kbd>ORBITS &nbsp; <kbd>L</kbd>LABELS &nbsp; <kbd>ESC</kbd>DESELECT</span></div>
<div id="scale-note">TO SCALE — TRUE DISTANCES &amp; SIZES</div>
<div id="scalebar"><div class="txt"></div><div class="bar"></div></div>
<div id="watermark">rameshverse.com</div>
<div id="creditsbox" role="dialog" aria-label="Data and image credits"><button id="creditsx" type="button" aria-label="Close">×</button>
<h4>CREDITS</h4>
${W.credits}
<p><b>STARS</b> Bright Star Catalogue, 5th Rev. Ed. (Hoffleit &amp; Warren, Yale). Proper motion applied to 2026.9.</p>
<p><b>MILKY WAY</b> <a href="https://sci.esa.int/web/gaia/-/60196-gaia-s-sky-in-colour-equirectangular-projection" target="_blank" rel="noopener">Gaia's sky in colour – equirectangular projection</a>, © ESA/Gaia/DPAC. Acknowledgement: Gaia Data Processing and Analysis Consortium (DPAC); A. Moitinho, A. F. Silva, M. Barros, C. Barata (University of Lisbon); H. Savietto (Fork Research). Licensed under <a href="https://creativecommons.org/licenses/by-sa/3.0/igo/" target="_blank" rel="noopener">CC BY-SA 3.0 IGO</a>. Changes made: resized and tone-adjusted.</p></div>

<div id="dock">
  <button class="btn" id="dock-toggle" aria-label="Time and view controls" aria-expanded="false">⚙</button>
  <div id="speedwrap">SPEED <input type="range" id="speed" min="0" max="100" step="0.5" value="40"><span id="speed-val"></span></div><div style="flex:0 0 100%;height:0"></div>
  <div class="dock-group" id="time-group">
    <button class="btn" id="btn-rev" title="Run time backwards (R)">◀ REVERSE</button>
    <button class="btn" id="btn-pause" title="Pause / resume (Space)">PAUSE</button>
    <input type="date" id="date-input" min="1800-01-01" max="2100-12-31" title="Jump to any date, 1800–2100">
    <button class="btn" id="btn-now" title="Jump back to today">NOW</button>
    ${W.equinoxTitle ? `<button class="btn" id="btn-equinox" title="${W.equinoxTitle}">NEXT EQUINOX</button>` : ''}
  </div>
  <div class="dock-group" id="view-group">
    <button class="btn" id="btn-orbits" title="Orbit lines: all / selected only / off (O)">ORBITS: ALL</button>
    <button class="btn" id="btn-labels" title="Names: smart / major moons only / off (L)">LABELS: SMART</button>
    <button class="btn" id="btn-rings" title="${W.ringsTitle || `Show / hide ${W.name}'s faint rings`}">RINGS: ON</button>
    <button class="btn" id="btn-share" title="Copy a link to this exact view and date">SHARE</button>
    <button class="btn" id="btn-spin" title="Slowly turn the view around">AUTO SPIN: OFF</button>
    <button class="btn" id="btn-reset">RESET</button>
    <button class="btn" id="btn-tour" title="Guided tour: how to use the simulator">HELP</button>
    <button class="btn" id="btn-credits" title="Data and image credits">CREDITS</button>
  </div>
</div>

<datalist id="moon-list"></datalist>
`; })(WORLD));

fetch(WORLD.dataFile).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); }).then(function(DATA){
(function(){

// ================================================================================================
//  THE PLANET'S MOONS SIMULATOR — everything is drawn TRUE TO SCALE.
//  1 scene unit = 1000 km, the same scale for every world.
//  Orbit size, shape (eccentricity), tilt and period of every moon are the real catalogue values.
//  Phase and orbit orientation are illustrative (the catalogue has no epoch), .
// ================================================================================================
const $ = id => document.getElementById(id);
const DEG = Math.PI/180, TWO_PI = Math.PI*2;
const KM_U = 1/1000;                           // scene units per km
const PR_EQ = WORLD.eqRadiusKm, PR_POL = WORLD.polarRadiusKm;           // the planet's equatorial and polar radius, km
const PR_U = PR_EQ*KM_U;
const J2000 = 2451545.0;
const C_KM_S = 299792.458, AU_KM = 149597870.7;
const PL_GM = WORLD.gm;                     // km^3/s^2
const G_CONST = 6.6743e-11, EARTH_G = 9.80665, MOON_M = 7.342e22, MOON_D = 3474.8;
const SUN_ANG = WORLD.sunAngle;                      // the Sun's angular radius seen from the planet, rad
const OBLIQ = 23.43928*DEG;
const PL_TILT = WORLD.tiltDeg, PL_DAY_H = WORLD.dayHours, PL_MASS = WORLD.massKg;
const PL_STD = WORLD.orbit;
const jdNow = () => Date.now()/86400000 + 2440587.5;
const jdOfDate = s => Date.parse(s+'T00:00:00Z')/86400000 + 2440587.5;
const dateOfJD = jd => new Date((jd-2440587.5)*86400000);
const isMobile = () => window.matchMedia('(max-width:760px)').matches;

// ---------- DATA: the the planet moon catalogue is loaded from the data file (see the fetch at the top of this script) ----------
const GROUPS = DATA.meta.groups, GROUP_ORDER = DATA.meta.groupOrder;
const SKY_STARS=window.RV_SKY_STARS||[];   // shared file: /libraries/sky-stars.js
const NOTES = WORLD.notes;

// ---------- ORBITAL MECHANICS ----------
function makeElements(o){
  const i=o.i*DEG, om=o.om*DEG, w=o.w*DEG;
  const cw=Math.cos(w), sw=Math.sin(w), co=Math.cos(om), so=Math.sin(om), ci=Math.cos(i), si=Math.sin(i);
  return { jd0:o.jd0, a:o.a, e:o.e, M0:o.M0*DEG, n:o.n,
    P11:cw*co-sw*so*ci, P12:-sw*co-cw*so*ci, P21:cw*so+sw*co*ci, P22:-sw*so+cw*co*ci, P31:sw*si, P32:cw*si };
}
function standishElements(r, jd){
  const T=(jd-J2000)/36525;
  const a=r[0]+r[1]*T, e=r[2]+r[3]*T, I=r[4]+r[5]*T, L=r[6]+r[7]*T, vp=r[8]+r[9]*T, Om=r[10]+r[11]*T;
  return makeElements({jd0:jd, a, e, i:I, om:Om, w:vp-Om, M0:L-vp, n:(r[7]-r[9])/36525*DEG});
}
function solveE(M, e){
  M = ((M % TWO_PI) + TWO_PI) % TWO_PI;
  let E = e < 0.8 ? M : Math.PI;
  for(let k=0;k<12;k++){ E -= (E - e*Math.sin(E) - M)/(1 - e*Math.cos(E)); }
  return E;
}
// the planet's heliocentric position in AU, in the scene's ecliptic frame (ecliptic X,Y,Z -> X, Z, -Y)
function planetHelio(jd, out){
  const el = standishElements(PL_STD, jd), E = solveE(el.M0 + el.n*(jd-el.jd0), el.e);
  const xp = el.a*(Math.cos(E)-el.e), yp = el.a*Math.sqrt(1-el.e*el.e)*Math.sin(E);
  const X = el.P11*xp+el.P12*yp, Y = el.P21*xp+el.P22*yp, Z = el.P31*xp+el.P32*yp;
  return out.set(X, Z, -Y);
}
function poleVec(ra, dec){
  ra*=DEG; dec*=DEG;
  const x=Math.cos(dec)*Math.cos(ra), y=Math.cos(dec)*Math.sin(ra), z=Math.sin(dec);
  return new THREE.Vector3(x, z*Math.cos(OBLIQ)-y*Math.sin(OBLIQ), -(y*Math.cos(OBLIQ)+z*Math.sin(OBLIQ))).normalize();
}
function eq2scene(raDeg, decDeg, out){
  const ra = raDeg*DEG, dec = decDeg*DEG, x = Math.cos(dec)*Math.cos(ra), y = Math.cos(dec)*Math.sin(ra), z = Math.sin(dec);
  return out.set(x, -y*Math.sin(OBLIQ)+z*Math.cos(OBLIQ), -(y*Math.cos(OBLIQ)+z*Math.sin(OBLIQ))).normalize();
}
const NORTH = poleVec(WORLD.northPole[0], WORLD.northPole[1]);       // the planet's IAU north pole: latitudes N and S on it and its moons follow this
const POLE = WORLD.retrograde ? NORTH.clone().negate() : NORTH;       // the direction it spins ABOUT (right-hand rule). The moons' orbit frame, the camera's up and the rings all use this
const U_AX = new THREE.Vector3(0,1,0).cross(POLE).normalize();
const V_AX = new THREE.Vector3().crossVectors(POLE, U_AX).normalize();

// ---------- FORMATTING ----------
const fmt = n => n.toLocaleString('en-US');
function sup(n){ const m={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻'}; return String(n).split('').map(c=>m[c]||c).join(''); }
function fmtMass(kg){ const e=Math.floor(Math.log10(kg)); return (kg/Math.pow(10,e)).toFixed(2)+' × 10'+sup(e)+' kg'; }
function sig(x, n){
  if(x===0) return '0';
  const a=Math.abs(x);
  if(a>=1e6 || a<1e-3){ const e=Math.floor(Math.log10(a)); return (x/Math.pow(10,e)).toFixed(n-1)+' × 10'+sup(e); }
  return fmt(Number(x.toPrecision(n)));
}
function fmtLight(s){
  if(s < 60) return s.toFixed(s < 10 ? 2 : 1) + ' s';
  if(s < 3600) return Math.floor(s/60) + ' min ' + Math.round(s%60) + ' s';
  return Math.floor(s/3600) + ' h ' + Math.round((s%3600)/60) + ' min';
}
function fmtPeriod(d){
  if(d < 1) return (d*24).toFixed(1) + ' hours';
  const s = (d < 10 ? d.toFixed(3) : d < 100 ? d.toFixed(2) : d.toFixed(1)) + ' days';
  return d >= 365 ? s + ' (' + (d/365.25).toFixed(2) + ' yr)' : s;
}
function nice125(x){
  const ex = Math.pow(10, Math.floor(Math.log10(x))), f = x/ex;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * ex;
}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashStr(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
const clamp01 = v => v<0?0:v>1?1:v;
const mix = (a,b,t) => a+(b-a)*t;
function smooth(a,b,x){ const t=clamp01((x-a)/(b-a)); return t*t*(3-2*t); }

// ---------- THREE SETUP ----------
const wrap = $('canvas-wrap');
const scene = new THREE.Scene();
const skyScene = new THREE.Scene();          // stars and Milky Way are drawn first, in their own pass, so the planet and the moons are always solid in front of them
const camera = new THREE.PerspectiveCamera(50, window.innerWidth/window.innerHeight, 0.01, 5e6);
let renderer;
try { renderer = new THREE.WebGLRenderer({antialias:true, logarithmicDepthBuffer:true}); }
catch(err){
  const ld = $('loading');
  ld.querySelector('.txt').textContent = '3D VIEW UNAVAILABLE — THIS BROWSER OR DEVICE DOES NOT SUPPORT WEBGL';
  ld.querySelector('.bar').style.display = 'none';
  return;
}
renderer.autoClear = false;
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.matchMedia('(pointer:coarse)').matches ? 1.5 : 2));
wrap.appendChild(renderer.domElement);

const Y_AXIS = new THREE.Vector3(0,1,0), Z_AXIS = new THREE.Vector3(0,0,1), X_AXIS = new THREE.Vector3(1,0,0);
const tmpQ = new THREE.Quaternion(), tmpM = new THREE.Matrix4();
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpC = new THREE.Vector3();
const camFocus = new THREE.Vector3(0,0,0);     // the point the camera looks at, in the planet-centred coordinates (doubles)
const sunDir = new THREE.Vector3(1,0,0);       // unit vector from the planet towards the Sun

// ---------- LIGHT ----------
const sunLight = new THREE.DirectionalLight(0xfff3e0, 1.3);
scene.add(sunLight); scene.add(sunLight.target);
scene.add(new THREE.AmbientLight(0x2a3040, 0.55));

// ---------- STARFIELD (real stars + the Gaia Milky Way, same data as the Solar System Simulator) ----------
const SKY_R = 2800, MW_K = 0.30, MW_GAMMA = 1.5;
let starGroup;
function makeStars(){
  const grp = new THREE.Group();
  const n = SKY_STARS.length/4, pos = new Float32Array(n*3), col = new Float32Array(n*3), siz = new Float32Array(n), alp = new Float32Array(n), v = new THREE.Vector3();
  const ramp = [[-0.3,0.58,0.72,1],[0.0,0.7,0.8,1],[0.3,0.94,0.95,1],[0.6,1,0.95,0.84],[1.0,1,0.8,0.56],[1.5,1,0.63,0.42],[2.0,1,0.55,0.35]];
  for(let i=0;i<n;i++){
    const ra = SKY_STARS[i*4]/100, dec = SKY_STARS[i*4+1]/100, mag = SKY_STARS[i*4+2]/10, bv = SKY_STARS[i*4+3]/100;
    eq2scene(ra, dec, v).multiplyScalar(SKY_R);
    pos[i*3] = v.x; pos[i*3+1] = v.y; pos[i*3+2] = v.z;
    let k = 0; while(k < ramp.length-2 && bv > ramp[k+1][0]) k++;
    const a = ramp[k], b = ramp[k+1], t = Math.max(0, Math.min(1, (bv-a[0])/(b[0]-a[0])));
    col[i*3] = a[1]+(b[1]-a[1])*t; col[i*3+1] = a[2]+(b[2]-a[2])*t; col[i*3+2] = a[3]+(b[3]-a[3])*t;
    siz[i] = 1.7 + Math.max(0, 5.7-mag)*0.95;
    alp[i] = Math.max(0.32, Math.min(1, 0.38+(5.7-mag)*0.17));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos,3));
  geo.setAttribute('color', new THREE.BufferAttribute(col,3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(siz,1));
  geo.setAttribute('aAlpha', new THREE.BufferAttribute(alp,1));
  const mat = new THREE.ShaderMaterial({
    uniforms:{ uPx:{value:Math.min(window.devicePixelRatio||1, 2)} },
    vertexShader:`attribute float aSize; attribute float aAlpha; varying vec3 vC; varying float vA; uniform float uPx;
      void main(){ vC=color; vA=aAlpha; gl_PointSize=aSize*uPx; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader:`varying vec3 vC; varying float vA;
      void main(){ float d=length(gl_PointCoord-0.5)*2.0; if(d>1.0) discard; float a=pow(1.0-d,1.6); gl_FragColor=vec4(vC*(0.55+0.7*a), vA*(0.25+0.75*a)); }`,
    transparent:true, depthWrite:false, depthTest:false, vertexColors:true
  });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; grp.add(pts);
  const ngp = eq2scene(192.85948, 27.12825, new THREE.Vector3()), gc = eq2scene(266.40499, -28.93617, new THREE.Vector3());
  const gy = new THREE.Vector3().crossVectors(ngp, gc).normalize();
  // the Gaia Milky Way picture is loaded from the site's textures folder, the same file as the Solar System Simulator (black until it arrives, or if it is missing)
  const mwTex = new THREE.DataTexture(new Uint8Array([0,0,0,255]), 1, 1, THREE.RGBAFormat); mwTex.needsUpdate = true;
  const mw = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.ShaderMaterial({
    uniforms:{ uN:{value:ngp}, uC:{value:gc}, uY:{value:gy}, uT:{value:mwTex}, uK:{value:MW_K} },
    vertexShader:`varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader:`varying vec3 vD; uniform vec3 uN,uC,uY; uniform sampler2D uT; uniform float uK;
      void main(){
        vec3 d=normalize(vD);
        float l=atan(dot(d,uY),dot(d,uC)), b=asin(clamp(dot(d,uN),-1.0,1.0));
        vec3 c=texture2D(uT,vec2(0.5-l/6.2831853,0.5+b/3.1415927)).rgb;
        c=max(c-0.05,0.0)*1.05;
        c=pow(c,vec3(MW_G));
        gl_FragColor=vec4(c*uK,1.0);
      }`.replace(/MW_G/g, MW_GAMMA.toFixed(2)),
    side:THREE.BackSide, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, depthTest:false
  }));
  new THREE.TextureLoader().load('/earth-rotation-live/textures/milkyway_gaia.png', t=>{
    t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
    const old = mw.material.uniforms.uT.value; mw.material.uniforms.uT.value = t; if(old) old.dispose();
  }, undefined, ()=>{});
  mw.scale.setScalar(SKY_R*1.15); mw.frustumCulled = false; mw.renderOrder = -5; grp.add(mw);
  pts.renderOrder = -4;
  skyScene.add(grp);
  return grp;
}
starGroup = makeStars();

function radialTexture(stops, size){
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), gr = g.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);
  stops.forEach(s=>gr.addColorStop(s[0], s[1]));
  g.fillStyle = gr; g.fillRect(0,0,size,size);
  return new THREE.CanvasTexture(c);
}

// ---------- THE SUN: the same granulation shader, corona and glow as the Solar System Simulator, placed at its true distance (about 5.2 AU) ----------
const SUN_R_U = 696000*KM_U, AU_U = AU_KM*KM_U, CORONA_HALF = 8;
const sunRadius = SUN_R_U;
const sunMat = new THREE.ShaderMaterial({
  uniforms:{ uTime:{value:0}, uGran:{value:12} },
  vertexShader:`
    #include <common>
#include <logdepthbuf_pars_vertex>

    varying vec3 vObj; varying vec3 vN; varying vec3 vV;
    void main(){
      vObj = position;
      vN = normalize(normalMatrix * normal);
      vec4 mv = modelViewMatrix * vec4(position,1.0);
      vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;

#include <logdepthbuf_vertex>

    }`,
  fragmentShader:`
    #include <common>
#include <logdepthbuf_pars_fragment>

    uniform float uTime; uniform float uGran;
    varying vec3 vObj; varying vec3 vN; varying vec3 vV;
    float hash(vec3 p){ p = fract(p*0.3183099 + 0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
    float noise(vec3 x){
      vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
      return mix(mix(mix(hash(i+vec3(0,0,0)),hash(i+vec3(1,0,0)),f.x), mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x), f.y),
                 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x), mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x), f.y), f.z);
    }
    float fbm(vec3 p){ float s = 0.0, a = 0.5; for(int k=0;k<5;k++){ s += a*noise(p); p *= 2.03; a *= 0.5; } return s; }
    vec3 hash3(vec3 p){
      p = vec3(dot(p,vec3(127.1,311.7,74.7)), dot(p,vec3(269.5,183.3,246.1)), dot(p,vec3(113.5,271.9,124.6)));
      return fract(sin(p)*43758.5453);
    }
    // cellular noise: x = distance to the nearest cell centre, y = to the second nearest (y-x is small along cell edges)
    vec2 worley(vec3 x){
      vec3 i = floor(x), f = fract(x); float d1 = 8.0, d2 = 8.0;
      for(int a=-1;a<=1;a++) for(int b=-1;b<=1;b++) for(int c=-1;c<=1;c++){
        vec3 g = vec3(float(a),float(b),float(c));
        vec3 o = hash3(i+g); o = 0.5 + 0.45*sin(uTime*0.35 + 6.2831*o);   // cells slowly boil
        vec3 r = g + o - f; float d = dot(r,r);
        if(d < d1){ d2 = d1; d1 = d; } else if(d < d2){ d2 = d; }
      }
      return vec2(sqrt(d1), sqrt(d2));
    }
    // ---- sunspots: bipolar groups in the two active belts (about 8-28 deg north and south), each a dark umbra in a streaky penumbra ----
    vec3 latlon(float la, float lo){ return vec3(cos(la)*cos(lo), sin(la), cos(la)*sin(lo)); }
    // returns x = umbra mask, y = penumbra brightness (1 = none), z = facular glow around the spots
    vec3 spots(vec3 p){
      float umb = 0.0, pen = 1.0, fac = 0.0;
      for(int g=0; g<9; g++){
        vec3 h = hash3(vec3(float(g)*1.37, 5.3, 2.1));
        float la = (h.x < 0.5 ? -1.0 : 1.0)*(0.14 + 0.34*h.y), lo = 6.2832*h.z;
        float big = 0.026 + 0.040*h.y*h.x*2.0;
        for(int k=0;k<4;k++){
          vec3 hk = hash3(vec3(float(g)*1.37 + float(k)*0.71, 9.1, float(k)+0.3));
          vec3 c; float s;
          if(k==0){ c = latlon(la, lo); s = big; }                                         // leader spot
          else if(k==1){ c = latlon(la + (hk.x-0.5)*0.05, lo - 0.10 - 0.10*hk.y); s = big*0.62; }   // follower, to the east
          else { c = latlon(la + (hk.x-0.5)*0.16, lo - (hk.y-0.35)*0.22); s = big*(0.16 + 0.18*hk.z); }   // small satellites
          float d = distance(p, c);
          if(d > s*2.6) continue;
          // ragged edge and radial penumbral filaments
          vec3 up = abs(c.y) > 0.95 ? vec3(1,0,0) : vec3(0,1,0);
          vec3 t1 = normalize(cross(c, up)), t2 = cross(c, t1);
          vec3 q = p - c*dot(p, c);
          float ang = atan(dot(q,t2), dot(q,t1));
          float rag = noise(p*48.0 + float(g)*3.1 + float(k)*7.7) - 0.5;
          float nd = d*(1.0 + 0.45*rag);
          float rU = s*0.40, rP = s;
          float um = 1.0 - smoothstep(rU*0.80, rU*1.08, nd);
          float pm = 1.0 - smoothstep(rP*0.92, rP*1.04, nd);
          float streak = noise(vec3(cos(ang), sin(ang), 0.0)*6.0 + vec3(0.0, 0.0, d*30.0));
          streak = 0.5*streak + 0.5*noise(vec3(cos(ang), sin(ang), 1.7)*13.0 + vec3(0.0, 0.0, d*45.0));
          float rad = clamp((nd - rU)/(rP - rU), 0.0, 1.0);
          float pb = mix(0.50, 0.92, rad)*(0.72 + 0.50*streak);                            // darker next to the umbra, streaky, brighter at the rim
          pen = min(pen, mix(1.0, pb, pm));
          umb = max(umb, um);
          fac = max(fac, smoothstep(s*2.5, s*1.05, nd)*(1.0 - pm));
        }
      }
      return vec3(umb, pen, fac);
    }
    void main(){
      #include <logdepthbuf_fragment>
      vec3 p = normalize(vObj);
      float t = uTime*0.05;
      // two layers of convection cells: bright granule centres, dark lanes between them
      vec2 w1 = worley(p*uGran + vec3(0.0, t*2.0, 0.0));
      vec2 w2 = worley(p*uGran*2.7 - vec3(t*3.0, 0.0, 0.0));
      float cell1 = smoothstep(0.0, 0.55, w1.y-w1.x), cell2 = smoothstep(0.0, 0.6, w2.y-w2.x);
      float gran = 0.55*cell1 + 0.45*cell2;
      float warp = fbm(p*2.5 + vec3(t, 0.0, -t));
      float heat = 0.30 + 0.45*gran + 0.35*warp;
      vec3 sp = spots(p);
      vec3 cool = vec3(0.90,0.30,0.04), mid = vec3(1.0,0.66,0.16), hot = vec3(1.0,0.95,0.70);
      float spotAmt = max(sp.x, 1.0 - sp.y);
      heat = mix(heat, 0.42 + 0.12*warp, spotAmt*0.8);               // convection is suppressed inside a spot: the granules fade
      vec3 col = mix(cool, mid, smoothstep(0.20,0.55,heat));
      col = mix(col, hot, smoothstep(0.55,0.95,heat));
      float mu0 = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
      col += vec3(1.0,0.88,0.62)*sp.z*(0.05 + 0.22*(1.0-mu0))*(0.6 + 0.8*gran);   // bright faculae, strongest towards the limb
      col *= sp.y;                                                      // penumbra
      col = mix(col, vec3(0.30,0.10,0.03)*col.r, sp.x*0.92);            // umbra: very dark, a little redder
      float mu = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
      col *= 0.30 + 0.70*pow(mu, 0.5);                                  // limb darkening
      col += vec3(1.0,0.40,0.08)*pow(1.0-mu, 3.5)*0.30;                 // hot red rim (chromosphere)
      gl_FragColor = vec4(col*1.2, 1.0);
    }`
});
const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(SUN_R_U, 96, 72), sunMat);
sunMesh.frustumCulled = false; scene.add(sunMesh);
const sunCorona = new THREE.Mesh(new THREE.PlaneGeometry(2,2), new THREE.ShaderMaterial({
  transparent:true, depthWrite:false, blending:THREE.AdditiveBlending,
  uniforms:{ uTime:{value:0}, uK:{value:CORONA_HALF} },
  vertexShader:`
    #include <common>
#include <logdepthbuf_pars_vertex>
varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);

#include <logdepthbuf_vertex>
 }`,
  fragmentShader:`
    #include <common>
#include <logdepthbuf_pars_fragment>

    varying vec2 vUv; uniform float uTime; uniform float uK;
    float h3(vec3 p){ p = fract(p*0.3183099 + 0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
    float n3(vec3 x){
      vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
      return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x), mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x), f.y),
                 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x), mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x), f.y), f.z);
    }
    float f3(vec3 p){ float s = 0.0, a = 0.5; for(int k=0;k<4;k++){ s += a*n3(p); p *= 2.1; a *= 0.5; } return s/0.9375; }
    void main(){
      #include <logdepthbuf_fragment>
      vec2 q = (vUv-0.5)*2.0; float r = length(q);
      if(r >= 1.0) discard;
      float rn = max(r*uK, 1.0);                     // distance in solar radii
      vec2 d = q/max(r,1e-4);
      float t = uTime*0.04;
      float ray  = f3(vec3(d*3.2, t));               // wide streamers
      float ray2 = f3(vec3(d*7.5+3.0, t*1.6+5.0));   // finer feathers
      float rays = smoothstep(0.38,0.80,ray)*0.75 + smoothstep(0.45,0.85,ray2)*0.45;
      float lane = 0.75 + 0.25*f3(vec3(d*11.0, rn*0.5));   // not equally bright along their length
      float glow = exp(-(rn-1.0)*2.1)*0.55 + exp(-(rn-1.0)*0.55)*0.16;
      float streak = rays*lane*exp(-(rn-1.0)*0.42)*0.55;
      float I = (glow + streak) * (1.0 - smoothstep(0.55, 1.0, r));
      vec3 c = mix(vec3(1.0,0.82,0.50), vec3(1.0,0.42,0.12), smoothstep(1.0,3.5,rn));
      gl_FragColor = vec4(c*I, 1.0);
    }`
}));
sunCorona.frustumCulled = false; scene.add(sunCorona);
const sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({
  map: radialTexture([[0,'rgba(255,170,60,0.35)'],[0.25,'rgba(255,120,30,0.12)'],[1,'rgba(255,80,20,0)']],256),
  transparent:true, depthWrite:false, blending:THREE.AdditiveBlending}));
sunHalo.frustumCulled = false; scene.add(sunHalo);
// a bright core a few pixels wide, so the Sun is always seen as a brilliant point (from the planet its true disc is under two pixels)
const sunCore = new THREE.Sprite(new THREE.SpriteMaterial({
  map: radialTexture([[0,'rgba(255,255,255,1)'],[0.28,'rgba(255,244,214,0.95)'],[0.6,'rgba(255,200,110,0.35)'],[1,'rgba(255,170,70,0)']],128),
  transparent:true, depthWrite:false, blending:THREE.AdditiveBlending}));
sunCore.frustumCulled = false; scene.add(sunCore);
const sunWP = new THREE.Vector3();
let sunGlare = 1;
function updateSun(){
  sunWP.copy(sunDir).multiplyScalar(plSunAU*AU_U);                       // the planet-centred, like everything else
  sunMesh.position.copy(sunWP).sub(camFocus);
  const dCam = Math.max(sunMesh.position.distanceTo(camera.position), 1);
  sunGlare = Math.sqrt(Math.max(1, dCam/AU_U));
  const t = performance.now()/1000;
  sunMat.uniforms.uTime.value = t;
  // the glow squares sit a little behind the Sun's sphere so the depth buffer never has to choose between the two
  const shift = SUN_R_U*1.2, kk = (dCam+shift)/dCam;
  tmpA.copy(sunMesh.position).sub(camera.position).normalize();
  sunCorona.position.copy(sunMesh.position).addScaledVector(tmpA, shift);
  sunHalo.position.copy(sunCorona.position); sunCore.position.copy(sunMesh.position);
  sunCorona.quaternion.copy(camera.quaternion);
  sunCorona.material.uniforms.uTime.value = t;
  sunCorona.scale.setScalar(SUN_R_U*CORONA_HALF*sunGlare*(surf ? 1 : 1 + 0.012*Math.sin(t/1.3))*kk);
  sunHalo.scale.setScalar(SUN_R_U*20*sunGlare*kk);
  const px = Math.min(40, Math.max(6, 26/Math.sqrt(dCam/AU_U)*(surf?1.2:1)));
  sunCore.scale.setScalar(dCam*px/window.innerHeight*2*Math.tan(camera.fov/2*DEG)*2);
}


// ================================================================================================
//  PROCEDURAL SURFACES: the planet and the moons are painted by code (no image files)
// ================================================================================================
function h3(x,y,z){ const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return s-Math.floor(s); }
function vn(x,y,z){
  const ix=Math.floor(x), iy=Math.floor(y), iz=Math.floor(z), fx=x-ix, fy=y-iy, fz=z-iz;
  const ux=fx*fx*(3-2*fx), uy=fy*fy*(3-2*fy), uz=fz*fz*(3-2*fz), L=(a,b,t)=>a+(b-a)*t;
  return L(L(L(h3(ix,iy,iz),h3(ix+1,iy,iz),ux), L(h3(ix,iy+1,iz),h3(ix+1,iy+1,iz),ux), uy),
           L(L(h3(ix,iy,iz+1),h3(ix+1,iy,iz+1),ux), L(h3(ix,iy+1,iz+1),h3(ix+1,iy+1,iz+1),ux), uy), uz);
}
function fb(x,y,z,o){ let s=0,a=0.5,f=1,n=0; for(let i=0;i<o;i++){ s+=a*vn(x*f,y*f,z*f); n+=a; a*=0.5; f*=2.02; } return s/n; }
function spotList(n, seed, rmin, rmax){
  const R = rng(seed), a = new Float32Array(n*5);
  for(let i=0;i<n;i++){
    let x=R()*2-1, y=R()*2-1, z=R()*2-1; const l=Math.hypot(x,y,z)||1;
    const r = rmin + (rmax-rmin)*Math.pow(R(),2.2);
    a[i*5]=x/l; a[i*5+1]=y/l; a[i*5+2]=z/l; a[i*5+3]=r; a[i*5+4]=Math.cos(r*1.3);
  }
  return a;
}
// craters: dark floor, bright rim
function craterField(X,Y,Z,sp,o,dark,bright){
  let f = 1;
  for(let i=0;i<sp.length;i+=5){
    const d = X*sp[i]+Y*sp[i+1]+Z*sp[i+2];
    if(d > sp[i+4]){
      const a = Math.acos(d>1?1:d)/sp[i+3];
      if(a < 1) f -= dark*(1-smooth(0.35,1.0,a));
      f += bright*Math.exp(-((a-1)*(a-1))/0.018);
    }
  }
  f = f<0.2?0.2:f>1.6?1.6:f;
  o[0]*=f; o[1]*=f; o[2]*=f;
}
const lerp3 = (a,b,t,o)=>{ o[0]=mix(a[0],b[0],t); o[1]=mix(a[1],b[1],t); o[2]=mix(a[2],b[2],t); };

// Features that sit at one place on a moon are given as a latitude and longitude, in the same frame the surface view uses (longitude 0 faces the planet)
const latlonVec = (la, lo) => { la *= DEG; lo *= DEG; return [-Math.cos(la)*Math.cos(lo), Math.sin(la), Math.cos(la)*Math.sin(lo)]; };
const angTo = (X,Y,Z,v) => Math.acos(Math.min(1, X*v[0]+Y*v[1]+Z*v[2]));

// the planet's and the big moons' surfaces are painted by the page's own code (WORLD.paint), using these helpers
const PAINT = WORLD.paint({rng, hashStr, vn, fb, mix, clamp01, smooth, spotList, craterField, lerp3, latlonVec, angTo, DEG});
const planetFn = PAINT.planet;

function genericFnFor(tint){
  const sp = spotList(22, hashStr(tint.join(',')), 0.03, 0.16);
  return function(X,Y,Z,lat,lon,o){
    const n = fb(X*3,Y*3,Z*3,4);
    const k = 0.55 + 0.6*n;
    o[0]=tint[0]*k; o[1]=tint[1]*k; o[2]=tint[2]*k;
    craterField(X,Y,Z,sp,o,0.25,0.3);
  };
}
// time-sliced painter: a few milliseconds per frame, so the page never freezes
const texJobs = [];
function queueTex(w, h, fn, apply, front){
  const j = {w,h,fn,apply,row:0,canvas:null,ctx:null,img:null};
  if(front) texJobs.unshift(j); else texJobs.push(j);
}
const _o = [0,0,0];
function runTex(budgetMs){
  const t0 = performance.now();
  while(texJobs.length && performance.now()-t0 < budgetMs){
    const j = texJobs[0];
    if(!j.img){ j.canvas = document.createElement('canvas'); j.canvas.width = j.w; j.canvas.height = j.h; j.ctx = j.canvas.getContext('2d'); j.img = j.ctx.createImageData(j.w, j.h); }
    const d = j.img.data;
    while(j.row < j.h && performance.now()-t0 < budgetMs){
      const y = j.row, lat = (0.5-(y+0.5)/j.h)*Math.PI, cl = Math.cos(lat), sl = Math.sin(lat);
      for(let x=0;x<j.w;x++){
        const lon = (x+0.5)/j.w*TWO_PI;
        const X = -Math.cos(lon)*cl, Z = Math.sin(lon)*cl;       // the same mapping a three.js sphere uses
        j.fn(X, sl, Z, lat, lon, _o);
        const k = (y*j.w+x)*4;
        d[k] = _o[0]*255; d[k+1] = _o[1]*255; d[k+2] = _o[2]*255; d[k+3] = 255;
      }
      j.row++;
    }
    if(j.row >= j.h){
      j.ctx.putImageData(j.img, 0, 0);
      const tex = new THREE.CanvasTexture(j.canvas);
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      j.apply(tex);
      texJobs.shift();
    }
  }
}

// ================================================================================================
//  THE PLANET
// ================================================================================================
// ================================================================================================
//  THE PLANET
// ================================================================================================
const bodies = [];      // everything that can be selected or labelled
const moons = [];
const occ = Array.from({length:8}, ()=>new THREE.Vector4());      // up to 8 moons whose shadows can fall on the planet's clouds
// the planet's shading. The Sun is the only real light on its clouds, so:
//  - the ambient "fill" light is removed from the planet: its night side is almost black, not dark blue-grey;
//  - a narrow, warm twilight zone softens the terminator (the haze scatters light a little way past the day/night line);
//  - on the night side only: a faint aurora around the magnetic poles. the planet's magnetic axis is tilted about 59 degrees from its spin axis,
//    so the ovals sit far from the geographic poles and sweep round as the planet turns. It is illustrative (the real aurora is mostly ultraviolet).
//    Set PL_NIGHT_FX to false to switch it off.
const PL_NIGHT_FX = true;
const plTime = {value:0};
const plMat = new THREE.MeshStandardMaterial({color:WORLD.globeColor, roughness:1, metalness:0});
plMat.onBeforeCompile = sh => {
  sh.uniforms.uOcc = {value:occ}; sh.uniforms.uSunDir = {value:sunDir};
  sh.uniforms.uPlC = {value:plMesh.position}; sh.uniforms.uPole = {value:POLE}; sh.uniforms.uTime = plTime;
  if(WORLD.planetUniforms) Object.assign(sh.uniforms, WORLD.planetUniforms());
  const rjE = PR_U.toFixed(4), rjP = (PR_POL*KM_U).toFixed(4);
  const fx = PL_NIGHT_FX ? (WORLD.nightGlsl || `
      if(night > 0.004){
        vec3 op = normalize(vOP);                               // position on the planet in its own turning frame (local y = north pole)
        vec3 mag = vec3(${WORLD.magneticAxis.map(v=>v.toFixed(4)).join(', ')});                // the magnetic axis, tilted about 59 degrees from the spin axis
        float aN = acos(clamp(dot(op, mag), -1.0, 1.0)), aS = acos(clamp(dot(op, -mag), -1.0, 1.0));
        float uN = (aN-0.38)/0.07, uS = (aS-0.38)/0.07;
        float ring = exp(-uN*uN) + 0.7*exp(-uS*uS);
        float fl = 0.35 + 0.65*jn(op*14.0 + vec3(0.0, 0.0, uTime*0.10));
        gl_FragColor.rgb += vec3(0.45, 0.85, 0.95)*ring*fl*0.12*night;
      }`) : '';
  sh.vertexShader = sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP; varying vec3 vOP;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz; vOP=position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vWP; varying vec3 vOP; uniform vec4 uOcc[8]; uniform vec3 uSunDir, uPlC, uPole; uniform float uTime;${WORLD.planetGlslUniforms || ''}
    // sunlight on the clouds: max(0, n.l) with its sharp corner rounded off (a "soft plus"), so there is no visible line at the day/night boundary
    float jSoft(float x){ return 0.09*log(1.0 + exp(x/0.09)); }
    float jh(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
    float jn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
      return mix(mix(mix(jh(i),jh(i+vec3(1,0,0)),f.x), mix(jh(i+vec3(0,1,0)),jh(i+vec3(1,1,0)),f.x), f.y),
                 mix(mix(jh(i+vec3(0,0,1)),jh(i+vec3(1,0,1)),f.x), mix(jh(i+vec3(0,1,1)),jh(i+vec3(1,1,1)),f.x), f.y), f.z); }${WORLD.planetGlsl || ''}`)
    // no ambient light on the planet: take the stock lighting code and zero its ambient term
    .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getAmbientLightIrradiance( ambientLightColor )', 'vec3( 0.0 )'))
    .replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometry.normal, directLight.direction ) );', 'float dotNL = jSoft( dot( geometry.normal, directLight.direction ) );'))
    .replace('#include <dithering_fragment>', `#include <dithering_fragment>
      // how far this spot is from the day/night line: the true surface normal of the squashed planet against the Sun's direction
      vec3 dJ = vWP - uPlC; float zJ = dot(dJ, uPole);
      vec3 nJ = normalize((dJ - zJ*uPole)/(${rjE}*${rjE}) + uPole*(zJ/(${rjP}*${rjP})));
      float ndl = dot(nJ, uSunDir);
      float tw = smoothstep(-0.15, 0.0, ndl)*(1.0 - smoothstep(0.0, 0.12, ndl));          // warm twilight band either side of the terminator
      gl_FragColor.rgb += diffuseColor.rgb*(vec3(${(WORLD.twilightColor || [1.0, 0.80, 0.58]).map(v=>v.toFixed(2)).join(', ')})*tw*0.03 + 0.012);       // + a barely visible floor (starlight, ring and moon light)${WORLD.planetLitGlsl || ''}
      float shd = 0.0;
      for(int i=0;i<8;i++){
        vec3 c = uOcc[i].xyz - vWP; float t = dot(c, uSunDir); float r = uOcc[i].w;
        if(t > 0.0 && r > 0.0){
          float d = length(c - t*uSunDir); float pen = ${SUN_ANG}*t;
          float depth = min(1.0, (r*r)/(pen*pen+1e-9));
          shd = max(shd, depth*(1.0 - smoothstep(max(r-pen,0.0), r+pen+0.0001, d)));
        }
      }
      gl_FragColor.rgb *= (1.0 - 0.93*shd);
      float night = 1.0 - smoothstep(-0.04, 0.10, ndl);${fx}`);
};
const plMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), plMat);
plMesh.scale.set(PR_U, PR_POL*KM_U, PR_U);
const qAlign = new THREE.Quaternion().setFromUnitVectors(Y_AXIS, NORTH);       // the mesh's own up (+y) is the planet's north pole
scene.add(plMesh);
const planetBody = {kind:'planet', name:`${PU}`, mesh:plMesh, rad:PR_U, wp:new THREE.Vector3(), lp:0, color:WORLD.color,
  worldPos(out){ return out.set(0,0,0); }};
plMesh.userData.body = planetBody;
bodies.push(planetBody);
// the planet is painted by code (see planetFn). To use a real picture instead, put the path of an equirectangular map in PLANET_MAP.
const PLANET_MAP = WORLD.map;
function paintPlanet(){ if(!planetFn) return; queueTex(...(WORLD.planetTexSize || [1024, 512]), planetFn, t=>{ plMat.map = t; plMat.color.set(0xffffff); plMat.needsUpdate = true; }, true); }
if(PLANET_MAP){
  new THREE.TextureLoader().load(PLANET_MAP, tex=>{
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const old = plMat.map; plMat.map = tex; plMat.color.set(0xffffff); plMat.needsUpdate = true; if(old) old.dispose();
  }, undefined, paintPlanet);
} else paintPlanet();

// the rings come from the page (WORLD.rings: [inner km, outer km, brightness]). Very narrow ones are drawn at least ~22 km wide to be seen at all.
const ringMesh = WORLD.ringMesh ? WORLD.ringMesh({KM_U, PR_U, PR_POL, SUN_ANG, sunDir, POLE, Z_AXIS, scene, rng, smooth, clamp01}) : (()=>{      // a world can build its own ring; otherwise it is drawn from WORLD.rings
const RING_IN = WORLD.ringSpan[0], RING_OUT = WORLD.ringSpan[1];
const RINGS = WORLD.rings;
const ringTex = (()=>{
  const W = 4096, c = document.createElement('canvas'); c.width = W; c.height = 4;      // one strip: the brightness of the rings along the radius
  const g = c.getContext('2d'), img = g.createImageData(W, 4), d = img.data;
  for(let x=0; x<W; x++){
    const km = RING_IN + (x+0.5)/W*(RING_OUT-RING_IN);
    let a = 0;
    for(const r of RINGS){
      const mid = (r[0]+r[1])/2, hw = Math.max((r[1]-r[0])/2, 11);
      a = Math.max(a, r[2]*(1 - smooth(hw*0.7, hw*1.1, Math.abs(km-mid))));
    }
    for(let y=0; y<4; y++){ const k = (y*W+x)*4; d[k] = WORLD.ringColor[0]; d[k+1] = WORLD.ringColor[1]; d[k+2] = WORLD.ringColor[2]; d[k+3] = Math.round(255*Math.min(1, a)); }
  }
  g.putImageData(img, 0, 0);
  const tx = new THREE.CanvasTexture(c); tx.anisotropy = 8; tx.wrapS = tx.wrapT = THREE.ClampToEdgeWrapping; return tx;
})();
const ringGeo = new THREE.RingGeometry(RING_IN*KM_U, RING_OUT*KM_U, 192, 1);
{
  const rp = ringGeo.attributes.position, ru = ringGeo.attributes.uv;      // the texture runs along the radius: u = 0 at the inner edge, 1 at the outer edge
  for(let i=0;i<rp.count;i++) ru.setXY(i, (Math.hypot(rp.getX(i), rp.getY(i)) - RING_IN*KM_U)/((RING_OUT-RING_IN)*KM_U), 0.5);
}
return new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({map:ringTex, transparent:true, side:THREE.DoubleSide, depthWrite:false}));
})();
ringMesh.quaternion.setFromUnitVectors(Z_AXIS, POLE);
ringMesh.renderOrder = 1;
scene.add(ringMesh);
const RINGX = ringMesh.userData;      // a world with more than one ring mesh gives show(on) and frame(...) here
let ringsOn = true;

// ================================================================================================
//  THE MOONS
// ================================================================================================
const ORB_N = 360, ORB_DENSE = 201;
function _vnLump(x,y,z){ return 0.6*vn(x,y,z)+0.3*vn(x*2.2,y*2.2,z*2.2)+0.1*vn(x*4.7,y*4.7,z*4.7); }
function moonGeo(big, ax, amp, seed, seg){
  const g = new THREE.SphereGeometry(1, seg[0], seg[1]), pos = g.attributes.position, v = new THREE.Vector3();
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos, i).normalize();
    const k = big ? 1 : 1 + amp*(_vnLump(v.x*1.8+seed, v.y*1.8, v.z*1.8)-0.5)*2;
    pos.setXYZ(i, v.x*ax[0]*k, v.y*ax[1]*k, v.z*ax[2]*k);
  }
  g.computeVertexNormals();
  if(big){                // a smooth ellipsoid: use its exact normals, so the seam where the sphere's UV wraps round cannot show up as a crease in the lighting
    const nrm = g.attributes.normal;
    for(let i=0;i<pos.count;i++){ v.set(pos.getX(i)/(ax[0]*ax[0]), pos.getY(i)/(ax[1]*ax[1]), pos.getZ(i)/(ax[2]*ax[2])).normalize(); nrm.setXYZ(i, v.x, v.y, v.z); }
  }
  return g;
}
// the planet's shadow on a moon, worked out for every pixel: the edge of the shadow sweeps across the moon's disc (with the soft penumbra the Sun's size gives it)
// instead of the whole moon switching off at once. Same squashed-planet shadow as eclipseFactor().
const moonShadowU = {uSunDir:{value:sunDir}, uPlC:{value:plMesh.position}, uPole:{value:POLE}};
function moonShadowPatch(sh){
  sh.uniforms.uSunDir = moonShadowU.uSunDir; sh.uniforms.uPlC = moonShadowU.uPlC; sh.uniforms.uPole = moonShadowU.uPole;
  sh.uniforms.uLag = {value:0}; this.userData.lag = sh.uniforms.uLag;
  const rj = PR_U.toFixed(5), rp = (PR_POL*KM_U).toFixed(5);
  sh.vertexShader = sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP; uniform vec3 uSunDir, uPlC, uPole; uniform float uLag;')
    .replace('#include <dithering_fragment>',`#include <dithering_fragment>
      {
        vec3 wp = vWP - uPlC; float s = dot(wp, uSunDir); float ecl = 1.0;
        if(s < 0.0){
          vec3 a = wp - s*uSunDir; float cz = dot(uPole, uSunDir);
          float M = sqrt(${rj}*${rj}*cz*cz + ${rp}*${rp}*(1.0-cz*cz));
          vec3 b = uPole - cz*uSunDir; float l1 = length(b), d = length(a);
          if(l1 > 1e-6){ b /= l1; float p1 = dot(a, b), k = ${rj}/M; d = sqrt(p1*p1*k*k + max(0.0, dot(a,a) - p1*p1)); }
          float pen = ${SUN_ANG}*(-s), umb = ${rj} - pen, pe = ${rj} + pen;
          ecl = d >= pe ? 1.0 : d <= umb ? 0.03 : 0.03 + 0.97*smoothstep(umb, pe, d);
        }
        ecl = uLag > 0.0 ? mix(ecl, 1.0, uLag) : mix(ecl, 0.03, -uLag);       // easing in time, see updatePositions
        gl_FragColor.rgb *= ecl;
      }`);
}
function groupTint(color){ const c = new THREE.Color(color); return [TB[0]+c.r*0.22, TB[1]+c.g*0.22, TB[2]+c.b*0.22]; }
const TB = WORLD.moonTintBase || [0.36, 0.36, 0.36];
const SECTIONS = ['Major','Inner','Irregular'];       // the five big moons, the inner moons among the rings, and the far-out captured moons
DATA.moons.slice().sort((a,b)=>a.semiMajorAxisKm-b.semiMajorAxisKm).forEach(d=>{
  const name = d.name.toUpperCase();
  const R = rng(hashStr(name+'#'));
  const gcol = GROUPS[d.group].color, section = GROUPS[d.group].section;
  let om = R()*360, w = R()*360, M0 = R()*360, P = d.orbitalPeriodDays;
  const known = WORLD.knownPositions && WORLD.knownPositions[name];      // real period and position along the orbit, for moons the page gives them for
  if(known){ P = known.periodDays; om = 0; w = 0; M0 = known.longitudeDeg; }
  const start = WORLD.orbitStart && WORLD.orbitStart(name, {rng, hashStr, moons:DATA.moons});      // a world can set where a moon starts on its orbit
  if(start){ ({om, w, M0, P} = start); }
  const el = makeElements({jd0:J2000, a:d.semiMajorAxisKm*KM_U, e:d.eccentricity, i:d.inclinationDeg, om, w, M0, n:TWO_PI/P});
  const ax = d.dimensionsKm ? d.dimensionsKm.map(v=>v/2*KM_U) : [d.diameterKm/2*KM_U, d.diameterKm/2*KM_U, d.diameterKm/2*KM_U];
  const rad = (ax[0]+ax[1]+ax[2])/3, big = d.diameterKm >= (WORLD.bigMoonKm || 400);
  const geo = moonGeo(big, ax, d.diameterKm >= 100 ? 0.07 : 0.13, R()*10, big ? [64,48] : d.diameterKm >= 20 ? [28,20] : [16,12]);
  const baseCol = new THREE.Color().setRGB(...groupTint(gcol));
  const mat = new THREE.MeshStandardMaterial({color:baseCol.clone(), roughness:0.95, metalness:0});
  mat.onBeforeCompile = function(sh){ moonShadowPatch.call(this, sh); };
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);
  // the orbit line is rebuilt every frame (see updateOrbitLine) so it always passes exactly through the moon
  const lg = new THREE.BufferGeometry(); const lpos = new THREE.BufferAttribute(new Float32Array(ORB_N*3),3); lpos.setUsage(THREE.DynamicDrawUsage); lg.setAttribute('position', lpos);
  const lp = WORLD.labelPriority ? WORLD.labelPriority(d) : section==='Major' ? 1 : 3 + (-Math.log10(Math.max(d.diameterKm,0.5)))*0.5;       // label priority: the big moons first, then by size
  const mb = {kind:'moon', name, d, group:d.group, section, color:gcol, el, ax, rad, big, mesh, mat, baseCol, lineGeo:lg, lp,
    aKm:d.semiMajorAxisKm, P, wp:new THREE.Vector3(), tex:false, ecl:1,
    obsR: big ? rad*1.004 : Math.max(ax[0],ax[1],ax[2])*1.25,
    worldPos(out){ return out.copy(this.wp); }};
  mesh.userData.body = mb;
  moons.push(mb); bodies.push(mb);
  // textures: the moons the page has painters for get their own maps
  const sp = PAINT.moonFor ? PAINT.moonFor(name, d) : PAINT.moons[name];
  if(sp){ mb.tex = true; const tw = PAINT.texSize ? PAINT.texSize(name, big) : big ? 1024 : 256; queueTex(tw, tw/2, sp, t=>{ mat.map = t; if(!WORLD.tintTexturedMoons) baseCol.set(0xffffff); mat.color.set(0xffffff); mat.needsUpdate = true; }); }
});
// the 8 moons whose shadows can fall on the planet's clouds: the biggest of the moons that orbit close in
const shadowCasters = WORLD.shadowCasters ? WORLD.shadowCasters(moons) : moons.filter(m=>m.section !== 'Irregular').sort((a,b)=>b.rad-a.rad).slice(0,8);
const moonByName = {}; bodies.forEach(b=>moonByName[b.name] = b);

// orbit lines
const orbitGroup = new THREE.Group(); scene.add(orbitGroup);
const lineMats = {};
GROUP_ORDER.forEach(g=>{ lineMats[g] = new THREE.LineBasicMaterial({color:new THREE.Color(GROUPS[g].color), transparent:true, opacity:0.11, depthWrite:false}); });
moons.forEach(m=>{ m.line = new THREE.LineLoop(m.lineGeo, lineMats[m.group]); m.line.frustumCulled = false; orbitGroup.add(m.line); });
const hiLine = new THREE.LineLoop(moons[0].lineGeo, new THREE.LineBasicMaterial({color:0xff5a5a, transparent:true, opacity:0.9, depthWrite:false}));
hiLine.frustumCulled = false; hiLine.visible = false; orbitGroup.add(hiLine);
let orbitMode = 0;        // 0 = all, 1 = selected only, 2 = off

// markers: moons too small to see are drawn as a dot, like stars
const mkPos = new Float32Array(moons.length*3), mkCol = new Float32Array(moons.length*3), mkSize = new Float32Array(moons.length);
moons.forEach((m,i)=>{ const c = new THREE.Color(m.color); mkCol[i*3]=c.r; mkCol[i*3+1]=c.g; mkCol[i*3+2]=c.b; });
const mkGeo = new THREE.BufferGeometry();
mkGeo.setAttribute('position', new THREE.BufferAttribute(mkPos,3));
mkGeo.setAttribute('aCol', new THREE.BufferAttribute(mkCol,3));
mkGeo.setAttribute('aSize', new THREE.BufferAttribute(mkSize,1));
const markers = new THREE.Points(mkGeo, new THREE.ShaderMaterial({
  uniforms:{ uPx:{value:Math.min(window.devicePixelRatio||1, 2)} },
  vertexShader:`attribute vec3 aCol; attribute float aSize; varying vec3 vC; uniform float uPx;
    void main(){ vC=aCol; gl_PointSize=aSize*uPx; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader:`varying vec3 vC; void main(){ float d=length(gl_PointCoord-0.5)*2.0; if(d>1.0) discard; gl_FragColor=vec4(vC*1.1, smoothstep(1.0,0.5,d)); }`,
  transparent:true, depthTest:false, depthWrite:false }));
markers.frustumCulled = false; markers.renderOrder = 20;
scene.add(markers);

// ---------- positions ----------
const PR_POL_U = PR_POL*KM_U, _ecA = new THREE.Vector3(), _ecB = new THREE.Vector3();
function eclipseFactor(wp){
  const s = wp.dot(sunDir); if(s >= 0) return 1;
  _ecA.copy(wp).addScaledVector(sunDir, -s);                       // offset from the shadow's axis, across the Sun's rays
  // the planet is squashed (its polar radius is 6.5 % smaller), so its shadow is an ellipse: the short axis lies along the planet's pole as seen from the Sun
  const cz = POLE.dot(sunDir), M = Math.sqrt(PR_U*PR_U*cz*cz + PR_POL_U*PR_POL_U*(1-cz*cz));
  _ecB.copy(POLE).addScaledVector(sunDir, -cz);
  let d = _ecA.length();
  const l1 = _ecB.length();
  if(l1 > 1e-6){ _ecB.multiplyScalar(1/l1); const p1 = _ecA.dot(_ecB), k = PR_U/M; d = Math.sqrt(p1*p1*k*k + Math.max(0, _ecA.lengthSq()-p1*p1)); }
  const pen = SUN_ANG*(-s), umb = PR_U - pen, pe = PR_U + pen;
  if(d >= pe) return 1;
  if(d <= umb) return 0.03;
  return 0.03 + 0.97*smooth(umb, pe, d);
}
function moonPos(b, jd, out){
  const el = b.el, E = solveE(el.M0 + el.n*(jd-J2000), el.e);
  const xp = el.a*(Math.cos(E)-el.e), yp = el.a*Math.sqrt(1-el.e*el.e)*Math.sin(E);
  return out.set(0,0,0).addScaledVector(U_AX, el.P11*xp+el.P12*yp).addScaledVector(V_AX, el.P21*xp+el.P22*yp).addScaledVector(POLE, el.P31*xp+el.P32*yp);
}
let simJD = jdNow();
const JD_MIN = jdOfDate('1800-01-01'), JD_MAX = jdOfDate('2100-12-31');
const plVec = new THREE.Vector3();
let plSunAU = 5.2;
function updatePositions(){
  planetHelio(simJD, plVec); plSunAU = plVec.length();
  sunDir.copy(plVec).negate().normalize();
  sunLight.position.copy(sunDir);
  const spin = (WORLD.retrograde ? -1 : 1)*(((simJD-J2000)*24/PL_DAY_H)%1)*TWO_PI;          // retrograde
  plMesh.quaternion.copy(qAlign).multiply(tmpQ.setFromAxisAngle(Y_AXIS, spin));
  moons.forEach(b=>{
    moonPos(b, simJD, b.wp);
    // tidally locked: the same face (and the long axis of a lumpy moon) always points at the planet
    tmpA.copy(b.wp).negate().normalize();
    tmpB.copy(NORTH).addScaledVector(tmpA, -NORTH.dot(tmpA)); if(tmpB.lengthSq() < 1e-8) tmpB.copy(U_AX); tmpB.normalize();
    tmpC.crossVectors(tmpA, tmpB);
    b.mesh.quaternion.setFromRotationMatrix(tmpM.makeBasis(tmpA, tmpB, tmpC));
    b.ecl = eclipseFactor(b.wp);
    b.mat.color.copy(b.baseCol);          // the planet's shadow is applied per pixel in the moon's shader (moonShadowPatch)
    // at fast time speeds a whole eclipse can pass between two frames: ease the light off and on over about half a second of real time, so it fades instead of blinking
    if(b.eclS == null) b.eclS = b.ecl;
    b.eclS += (b.ecl - b.eclS)*(1 - Math.exp(-frameDt/0.45));
    if(b.mat.userData.lag) b.mat.userData.lag.value = b.eclS > b.ecl ? (b.eclS - b.ecl)/(1.0001 - b.ecl) : -(b.ecl - b.eclS)/(b.ecl - 0.03 + 1e-4);
  });
}


// Orbit lines: sampled densely right around the moon and coarsely elsewhere, in doubles, relative to the camera focus.
function updateOrbitLine(m){
  const el = m.el, e = el.e, a = el.a, bsq = Math.sqrt(1-e*e);
  const E0 = solveE(el.M0 + el.n*(simJD-J2000), e);
  const dist = Math.max(m.dist || camRadius, 1e-6);
  const w = Math.min(Math.PI, Math.max(3e-5, dist*6/a));
  const arr = m.lineGeo.attributes.position.array;
  const ux=U_AX.x,uy=U_AX.y,uz=U_AX.z, vx=V_AX.x,vy=V_AX.y,vz=V_AX.z, px=POLE.x,py=POLE.y,pz=POLE.z;
  const fx=camFocus.x, fy=camFocus.y, fz=camFocus.z;
  const P11=el.P11,P12=el.P12,P21=el.P21,P22=el.P22,P31=el.P31,P32=el.P32;
  const full = w > Math.PI-1e-3, n1 = full ? 0 : ORB_DENSE, n2 = full ? ORB_N : ORB_N-ORB_DENSE;
  let k = 0;
  const put = E => {
    const xp = a*(Math.cos(E)-e), yp = a*bsq*Math.sin(E);
    const A = P11*xp+P12*yp, B = P21*xp+P22*yp, C = P31*xp+P32*yp;
    arr[k++] = ux*A+vx*B+px*C-fx; arr[k++] = uy*A+vy*B+py*C-fy; arr[k++] = uz*A+vz*B+pz*C-fz;
  };
  if(full){ for(let i=0;i<n2;i++) put(E0 + i/n2*TWO_PI); }
  else {
    for(let i=0;i<n1;i++) put(E0 - w + 2*w*i/(n1-1));            // the middle sample is the moon itself
    for(let i=1;i<=n2;i++) put(E0 + w + (TWO_PI-2*w)*i/(n2+1));
  }
  m.lineGeo.attributes.position.needsUpdate = true;
}

// ================================================================================================
//  CAMERA
// ================================================================================================
let frameDt = 1/60;
let camTheta = 0.9, camPhi = 1.25, camRadius = WORLD.startDistance || WORLD.cameraDistance;
let targetTheta = camTheta, targetPhi = camPhi, targetRadius = camRadius;
let locked = null;                      // the selected body (info panel, reticle)
let follow = null;                      // the body the camera rides along with
const lockOffset = new THREE.Vector3();
let EXTRA = null;
let surf = null;                        // the view from a moon's surface, while it is open
const DEFAULT_RADIUS = WORLD.cameraDistance, DEFAULT_THETA = 0.9, DEFAULT_PHI = 1.25;

function clampRadius(r){
  let minR = follow ? Math.max(1e-5, follow.rad*1.4) : 0.01;
  if(!follow && camFocus.length() < PR_U*1.3) minR = Math.max(minR, PR_U*1.25);        // never zoom into the middle of the planet
  return Math.max(minR, Math.min(2.5e5, r));
}
function updateCamera(){
  const ka = 1-Math.exp(-frameDt*11), kz = 1-Math.exp(-frameDt*7);      // time-based easing: the same smoothness at any frame rate
  camTheta += (targetTheta-camTheta)*ka;
  camPhi += (targetPhi-camPhi)*ka;
  camRadius = Math.exp(Math.log(camRadius) + (Math.log(targetRadius)-Math.log(camRadius))*kz);
  { const m = WORLD.minTilt || 0.03; camPhi = Math.max(m, Math.min(Math.PI-m, camPhi)); }
  const st = Math.sin(camPhi);
  camera.position.set(0,0,0).addScaledVector(U_AX, camRadius*st*Math.cos(camTheta)).addScaledVector(V_AX, camRadius*st*Math.sin(camTheta)).addScaledVector(POLE, camRadius*Math.cos(camPhi));
  camera.up.copy(POLE);
  camera.lookAt(0,0,0);
  const nearP = Math.max(1e-7, camRadius*0.002), farP = 5e6 + camRadius*4;
  if(Math.abs(camera.near-nearP) > nearP*0.02 || camera.far !== farP){ camera.near = nearP; camera.far = farP; camera.updateProjectionMatrix(); }
  camera.updateMatrixWorld();
}
renderer.domElement.addEventListener('contextmenu', e=>e.preventDefault());
let dragging = false, lastX=0, lastY=0, dragMoved = false, panning = false, panLastX=0, panLastY=0;
function panCamera(dx, dy){
  const panSpeed = camRadius * 0.0016;
  const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
  camFocus.addScaledVector(right, -dx*panSpeed);
  camFocus.addScaledVector(up, dy*panSpeed);
}
const touchIds = new Set();
let surfDrag = null;
renderer.domElement.addEventListener('pointerdown', e=>{
  if(e.pointerType==='touch'){
    touchIds.add(e.pointerId);
    if(touchIds.size >= 2){ dragging=false; panning=false; surfDrag=null; return; }
  }
  if(surf){ surfDrag={x:e.clientX,y:e.clientY}; wrap.classList.add('dragging'); return; }
  if(e.button===2){
    panning=true; panLastX=e.clientX; panLastY=e.clientY;
    if(follow) deselect(true);
  } else { dragging=true; dragMoved=false; lastX=e.clientX; lastY=e.clientY; }
  wrap.classList.add('dragging');
});
function endPointer(e){ touchIds.delete(e.pointerId); dragging=false; panning=false; surfDrag=null; wrap.classList.remove('dragging'); }
window.addEventListener('pointerup', endPointer);
window.addEventListener('pointercancel', endPointer);
window.addEventListener('pointermove', e=>{
  if(surfDrag){
    const dx=e.clientX-surfDrag.x, dy=e.clientY-surfDrag.y; surfDrag.x=e.clientX; surfDrag.y=e.clientY;
    const k = camera.fov*DEG/window.innerHeight;
    if(surf){ surf.yaw += dx*k; surf.pitch = Math.max(-1.5, Math.min(1.55, surf.pitch+dy*k)); }
    return;
  }
  if(panning){ const dx=e.clientX-panLastX, dy=e.clientY-panLastY; panLastX=e.clientX; panLastY=e.clientY; panCamera(dx,dy); return; }
  if(!dragging){ hoverPick(e); return; }
  if(!dragMoved){ if(Math.hypot(e.clientX-lastX, e.clientY-lastY) < 4) return; dragMoved = true; }
  const dx=e.clientX-lastX, dy=e.clientY-lastY; lastX=e.clientX; lastY=e.clientY;
  targetTheta -= dx*0.005; targetPhi -= dy*0.005;
});
function surfZoom(f){ camera.fov = Math.max(4, Math.min(100, camera.fov*f)); camera.updateProjectionMatrix(); }
function wheelStep(e){
  let d = e.deltaY; if(e.deltaMode === 1) d *= 33; else if(e.deltaMode === 2) d *= window.innerHeight;
  return Math.exp(Math.max(-100, Math.min(180, d))*0.0017);          // smooth, symmetric: zooming in then out returns to the same distance
}
function onWheel(e){
  e.preventDefault();
  if(surf){ surfZoom(wheelStep(e)); return; }
  targetRadius = clampRadius(targetRadius*wheelStep(e));
}
renderer.domElement.addEventListener('wheel', onWheel, {passive:false});
const labelLayer = $('labels');
labelLayer.addEventListener('wheel', onWheel, {passive:false});
let pinchStart=null, touchPanX=null, touchPanY=null;
renderer.domElement.addEventListener('touchmove', e=>{
  if(e.touches.length===2){
    const t0=e.touches[0], t1=e.touches[1], d=Math.hypot(t0.clientX-t1.clientX, t0.clientY-t1.clientY);
    if(surf){ if(pinchStart!=null) surfZoom(pinchStart/d); pinchStart=d; return; }
    const midX=(t0.clientX+t1.clientX)/2, midY=(t0.clientY+t1.clientY)/2;
    if(pinchStart!=null){ targetRadius *= (pinchStart/d); targetRadius = clampRadius(targetRadius); }
    if(touchPanX!=null){ if(follow) deselect(true); panCamera(midX-touchPanX, midY-touchPanY); }
    pinchStart=d; touchPanX=midX; touchPanY=midY;
  }
},{passive:true});
renderer.domElement.addEventListener('touchend', e=>{ if(e.touches.length<2){ pinchStart=null; touchPanX=null; touchPanY=null; } });

// ---------- PICKING: tiny moons are only dots, so we pick by screen distance ----------
const raycaster = new THREE.Raycaster(), mouse = new THREE.Vector2();
function pickAt(cx, cy){
  let best = null, bd = 1e9;
  moons.forEach(b=>{
    if(!b.vis) return;
    const d = Math.hypot(b.sx-cx, b.sy-cy), reach = Math.max(14, b.px+4);
    if(d < reach && d < bd){ bd = d; best = b; }
  });
  if(best) return best;
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((cx-rect.left)/rect.width)*2-1; mouse.y = -((cy-rect.top)/rect.height)*2+1;
  raycaster.setFromCamera(mouse, camera);
  return raycaster.intersectObject(plMesh).length ? planetBody : null;
}
function hoverPick(e){ if(surf || e.pointerType==='touch') return; wrap.style.cursor = pickAt(e.clientX, e.clientY) ? 'pointer' : ''; }
let clickStartX=0, clickStartY=0;
renderer.domElement.addEventListener('pointerdown', e=>{clickStartX=e.clientX;clickStartY=e.clientY;});
renderer.domElement.addEventListener('click', e=>{
  if(Math.abs(e.clientX-clickStartX)>=4 || Math.abs(e.clientY-clickStartY)>=4) return;
  if(surf){       // in the surface view, a click on empty sky or ground lets go of the LOOK AT choice and its red ring
    const t = find && find.t;
    if(t && !(t.inFront && Math.hypot(t.sx-e.clientX, t.sy-e.clientY) < Math.max(15, (t.px||0)+9))){ find = null; surfFind.value = ''; findRing.style.display = 'none'; }
    return;
  }
  const b = pickAt(e.clientX, e.clientY);
  if(b) selectBody(b); else if(locked) deselect();
});

// ================================================================================================
//  PANEL / SELECTION
// ================================================================================================
const panel = $('panel'), panelName = $('panel-name'), panelTag = $('panel-tag'), panelBody = $('panel-body'), panelClose = $('panel-close');
const reticle = $('reticle'), infoBtn = $('btn-info'), dockEl = $('dock');
let typeTimer = null;
function flyTo(body, closeRadius){
  const p = body.worldPos(new THREE.Vector3());
  lockOffset.copy(camFocus).sub(p);
  targetRadius = closeRadius;
}
const row = (k, v, id) => `<div class="row${id ? ' live' : ''}"><span class="k">${k}</span><span class="v"${id?` id="${id}"`:''}>${v}</span></div>`;
const sec = t => `<div class="sec">${t}</div>`;
const brief = t => `<div id="panel-brief">${sec('BRIEFING')}<div id="panel-desc" data-full="${t.replace(/"/g,'&quot;')}"></div></div>`;
function typeBrief(){
  clearInterval(typeTimer);
  const d = $('panel-desc'); if(!d) return;
  const full = d.dataset.full || '', cur = '<span class="cur"></span>';
  let i = 0; d.innerHTML = cur;
  typeTimer = setInterval(()=>{
    i = Math.min(full.length, i+5);
    d.textContent = full.slice(0, i); d.insertAdjacentHTML('beforeend', cur);
    if(i >= full.length) clearInterval(typeTimer);
  }, 16);
}
function setHighlight(b){
  if(b && b.kind==='moon' && orbitMode < 2){ hiLine.geometry = b.lineGeo; hiLine.visible = true; } else hiLine.visible = false;
  applyOrbitVisibility();
}
function selectBody(b){
  if(surf) return;
  locked = b; follow = b;
  panel.style.setProperty('--c', b.color);
  flyTo(b, b.kind==='planet' ? b.rad*3.2 : Math.max(b.rad*5, 3e-4));
  if(b.kind === 'planet'){
    panelName.textContent = `${PU}`; panelTag.textContent = WORLD.kindLabel || 'ICE GIANT';
    panelBody.innerHTML =
      sec('POSITION · LIVE') + row('DISTANCE FROM SUN','—','lv-sdist') + row('LIGHT TIME FROM SUN','—','lv-slight') +
      sec('PHYSICAL') + row('EQUATORIAL RADIUS', fmt(PR_EQ)+' km') + row('POLAR RADIUS', fmt(PR_POL)+' km') + row('MASS', fmtMass(PL_MASS)) +
      row('DAY LENGTH', PL_DAY_H+WORLD.dayLength) + row('AXIAL TILT', PL_TILT+'°') + row('KNOWN MOONS', String(moons.length)) +
      (WORLD.panelExtra ? WORLD.panelExtra(sec, row) : '') +
      sec('ORBIT') + row('MEAN DISTANCE FROM SUN', WORLD.meanDistance) + row('PERIOD', WORLD.period) +
      brief(typeof WORLD.brief==='function' ? WORLD.brief(moons, PR_EQ) : WORLD.brief);
  } else {
    const d = b.d, g = GROUPS[b.group];
    panelName.textContent = b.name; panelTag.textContent = b.group.toUpperCase() + (d.retrograde ? ' · RETROGRADE' : '');
    const mass = b.massKg = d.massE15kg==null ? null : d.massE15kg*1e15;
    const r = d.diameterKm/2*1000;
    const grav = mass ? G_CONST*mass/(r*r) : null, esc = mass ? Math.sqrt(2*G_CONST*mass/r)/1000 : null;
    const e = d.eccentricity;
    const orbitalNote = WORLD.orbitNote ? WORLD.orbitNote(b) : ' Its orbit’s size, shape, tilt and period are real; where it sits along the orbit, and the orbit’s orientation, are illustrative.' + WORLD.extraOrbitNote(b);
    panelBody.innerHTML =
      sec('POSITION · LIVE') + row(`DISTANCE FROM ${PU}`,'—','lv-dist') + row(`LIGHT TIME TO ${PU}`,'—','lv-light') +
      row('ORBITAL SPEED','—','lv-speed') + row('SUNLIGHT','—','lv-status') + row(`${PU} LOOKS`,'—','lv-ang') +
      sec('PHYSICAL') +
      row('DIAMETER', (d.diameterApprox?'≈ ':'') + (d.diameterKm<100 ? d.diameterKm.toFixed(1) : fmt(Math.round(d.diameterKm*10)/10)) + ' km' + (d.diameterUncertaintyKm ? ' ± '+d.diameterUncertaintyKm : '')) +
      (d.dimensionsKm ? row('DIMENSIONS', d.dimensionsKm.join(' × ')+' km') : '') +
      row('MASS', mass ? (d.massApprox?'≈ ':'') + fmtMass(mass) : 'UNKNOWN') +
      (mass && mass >= MOON_M*0.01 ? row('VS EARTH’S MOON', (mass/MOON_M).toFixed(mass/MOON_M<10?3:1)+' × mass') : '') +
      (grav ? row('SURFACE GRAVITY', sig(grav,3)+' m/s² · '+sig(grav/EARTH_G*100,2)+'% of Earth') : '') +
      (esc ? row('ESCAPE VELOCITY', sig(esc,3)+' km/s') : '') +
      row('ABS. MAGNITUDE', String(d.absMagnitude)) +
      sec('ORBIT') +
      row('GROUP', b.group) + row('DIRECTION', d.retrograde ? 'RETROGRADE' : 'PROGRADE') +
      row('SEMI-MAJOR AXIS', fmt(Math.round(d.semiMajorAxisKm))+' km') + row(`IN ${PU} RADII`, (d.semiMajorAxisKm/PR_EQ).toFixed(1)) +
      row('CLOSEST / FARTHEST', fmt(Math.round(d.semiMajorAxisKm*(1-e)))+' / '+fmt(Math.round(d.semiMajorAxisKm*(1+e)))+' km') +
      row('PERIOD', fmtPeriod(d.orbitalPeriodDays)) + row('ECCENTRICITY', String(e)) + row('INCLINATION', d.inclinationDeg+'°') +
      sec('DISCOVERY') + row('YEAR', d.discoveryYears ? d.discoveryYears.join(' / ') : String(d.discoveryYear)) + row('BY', d.discoverer) +
      brief((NOTES[b.name] ? NOTES[b.name]+' ' : (d.provisional ? 'Not yet formally named: this is a provisional designation. ' : '')) + g.description + orbitalNote);
  }
  panelBody.prepend($('panel-brief'));
  panelBody.scrollTop = 0;
  typeBrief();
  if(isMobile()){ infoBtn.classList.add('avail'); setMobilePanel(panel.classList.contains('show')); }
  else { panel.classList.add('show'); document.body.classList.add('has-panel'); }
  highlightButtons(b.name); setHighlight(b); updateSurfBtn();
  updateLive();
}
function deselect(releaseCamera){
  locked = null;
  if(releaseCamera === true) follow = null;
  panel.classList.remove('show'); document.body.classList.remove('has-panel');
  infoBtn.classList.remove('avail','active'); infoBtn.textContent = 'ⓘ INFO';
  reticle.style.display = 'none';
  highlightButtons(null); setHighlight(null); updateSurfBtn();
}
panelClose.addEventListener('click', ()=>{ if(isMobile() && locked) setMobilePanel(false); else deselect(); });
infoBtn.addEventListener('click', ()=>setMobilePanel(!panel.classList.contains('show')));
function setMobilePanel(on){
  panel.classList.toggle('show', on); document.body.classList.toggle('has-panel', on);
  infoBtn.classList.toggle('active', on); infoBtn.textContent = on ? '✕ INFO' : 'ⓘ INFO';
  if(on && dockEl.classList.contains('open')) setDock(false);
}
function updateLive(){
  const b = locked; if(!b) return;
  const s = (id, v) => { const el = $(id); if(el) el.textContent = v; };
  if(b.kind === 'planet'){
    s('lv-sdist', plSunAU.toFixed(3)+' AU · '+fmt(Math.round(plSunAU*AU_KM/1e6))+' M km');
    s('lv-slight', fmtLight(plSunAU*499.004784));
    return;
  }
  const rkm = b.wp.length()/KM_U;
  s('lv-dist', fmt(Math.round(rkm))+' km · '+(rkm/PR_EQ).toFixed(1)+' '+(WORLD.radiusUnit || 'RJ'));
  s('lv-light', fmtLight(rkm/C_KM_S));
  s('lv-speed', Math.sqrt(PL_GM*(2/rkm - 1/b.aKm)).toFixed(2)+' km/s');
  s('lv-status', b.ecl > 0.99 ? 'FULL SUNLIGHT' : b.ecl < 0.05 ? `IN ${PU}’S SHADOW` : 'PARTIAL ECLIPSE');
  const ang = 2*Math.atan(PR_EQ/rkm)/DEG;
  s('lv-ang', ang.toFixed(1)+'° across · '+(ang/0.5).toFixed(0)+'× the Moon from Earth');
}

// ---------- BUTTON ROWS ----------
const bodiesRow = $('bodies-row'), catRow = $('cat-row'), catOpenRow = $('cat-open-row');
function addBodyButton(container, b, cls){
  const btn = document.createElement('button');
  btn.className = 'btn body-btn ' + cls; btn.textContent = b.name; btn.dataset.name = b.name; btn.title = b.kind==='moon' ? b.group+' group' : `${PN}`;
  btn.style.setProperty('--c', b.color);
  btn.addEventListener('click', ()=>{ if(surf) return; selectBody(b); });
  container.appendChild(btn); return btn;
}
const tagEl = t => { const s = document.createElement('span'); s.className = 'row-tag'; s.textContent = t; return s; };
addBodyButton(bodiesRow, planetBody, 'k-planet');
(WORLD.moonRows || [{tag:'MAJOR', section:'Major'}]).forEach(r=>{       // the moons with their own buttons in the top row
  bodiesRow.appendChild(tagEl(r.tag));
  moons.filter(m=>r.names ? r.names.includes(m.name) : r.group ? m.group===r.group : m.section===r.section).forEach(m=>addBodyButton(bodiesRow, m, 'k-moon'));
});
const surfTopBtn = document.createElement('button');
surfTopBtn.className = 'btn body-btn k-surface'; surfTopBtn.id = 'btn-surf-top'; surfTopBtn.disabled = true;
surfTopBtn.innerHTML = '<span>◉</span> SURFACE VIEW'; surfTopBtn.title = `Select ${PN} or a moon to enable`;
surfTopBtn.addEventListener('click', ()=>{ if(locked && (locked.kind==='moon' || locked===planetBody) && !surf) enterSurface(locked); });
bodiesRow.appendChild(surfTopBtn);
function updateSurfBtn(){
  const ok = !!locked && (locked.kind === 'moon' || locked === planetBody);
  surfTopBtn.disabled = !ok;
  surfTopBtn.title = ok ? (locked === planetBody ? `Hover above ${PN}\u2019s cloud tops and watch the moons rise and set` : 'Stand on ' + locked.name + ` and look up at ${PN}`) : `Select ${PN} or a moon to enable`;
}
{
  const inp = document.createElement('input');
  inp.id = 'moon-search'; inp.className = 'btn'; inp.type = 'search'; inp.setAttribute('list','moon-list'); inp.placeholder = 'SEARCH MOON'; inp.autocomplete = 'off';
  bodiesRow.appendChild(inp);
  const dl = $('moon-list'); moons.forEach(m=>{ const o = document.createElement('option'); o.value = m.name; dl.appendChild(o); });
  const go = ()=>{
    const q = inp.value.trim().toUpperCase(); if(!q) return;
    const b = bodies.find(x=>x.name===q) || bodies.find(x=>x.name.startsWith(q)) || bodies.find(x=>x.name.includes(q));
    if(b){ selectBody(b); inp.value = ''; inp.blur(); } else showToast('NO MOON NAMED “'+inp.value.trim()+'”');
  };
  inp.addEventListener('change', go);
  inp.addEventListener('keydown', e=>{ e.stopPropagation(); if(e.key==='Enter') go(); });
  const sel = document.createElement('select');
  sel.id = 'mob-pick'; sel.className = 'btn mob-only'; sel.setAttribute('aria-label','Pick any moon');
  sel.innerHTML = '<option value="">ALL MOONS ▾</option>' + GROUP_ORDER.map(g=>'<optgroup label="'+g.toUpperCase()+'">'+moons.filter(m=>m.group===g).map(m=>'<option>'+m.name+'</option>').join('')+'</optgroup>').join('');
  sel.addEventListener('change', ()=>{ const b = moonByName[sel.value]; if(b) selectBody(b); sel.value = ''; });
  bodiesRow.appendChild(sel);
}
const CATS = WORLD.moonMenus || [
  {id:'INNER', label:'INNER MOONS', section:'Inner', color:'#ffd27a'},
  {id:'IRREGULAR', label:'IRREGULAR MOONS', section:'Irregular', color:'#ff7a7a'}
];
const catOf = {}; let openCat = null;
CATS.forEach(c=>{
  c.moons = moons.filter(m=>c.groups ? c.groups.includes(m.group) : m.section===c.section);
  c.moons.forEach(m=>catOf[m.name] = c.id);
  const btn = document.createElement('button');
  btn.className = 'btn cat-btn'; btn.dataset.cat = c.id;
  btn.style.setProperty('--c', c.color || GROUPS[c.groups[0]].color);
  btn.innerHTML = c.label + ' <span class="n">'+c.moons.length+'</span> <span class="car">▾</span>';
  btn.addEventListener('click', ()=>showCategory(openCat===c.id ? null : c.id));
  catRow.appendChild(btn);
});
function showCategory(id){
  openCat = id;
  catRow.querySelectorAll('.cat-btn').forEach(b=>b.classList.toggle('active', b.dataset.cat===id));
  catOpenRow.innerHTML = '';
  const c = CATS.find(x=>x.id===id);
  if(c){ c.moons.forEach(m=>addBodyButton(catOpenRow, m, 'k-moon')); catOpenRow.classList.add('show'); highlightButtons(locked ? locked.name : null, true); }
  else catOpenRow.classList.remove('show');
}
function highlightButtons(name, noOpen){
  if(!noOpen && name && catOf[name] && catOf[name] !== openCat) showCategory(catOf[name]);
  document.querySelectorAll('#top-controls .body-btn').forEach(b=>b.classList.toggle('active', b.dataset.name===name));
  if(name && isMobile()){ const a = bodiesRow.querySelector('.body-btn.active'); if(a) a.scrollIntoView({inline:'center', block:'nearest'}); }
}
// ←/→ step through the moons by distance from the planet
function stepSelection(dir){
  const list = [planetBody].concat(moons);
  const idx = locked ? list.indexOf(locked) : -1;
  selectBody(list[(idx + dir + list.length) % list.length]);
}

// ---------- NAME LABELS ----------
bodies.forEach(b=>{
  const el = document.createElement('div');
  el.className = 'lbl ' + (b.kind==='moon' ? 'moon' : 'world');
  el.textContent = b.name; el.style.setProperty('--c', b.color);
  el.addEventListener('click', ev=>{ ev.stopPropagation(); if(surf){ return; } selectBody(b); });
  labelLayer.appendChild(el);
  b.label = el; b.labelW = b.name.length*6.8 + 14; b.labelOn = false;
});
let labelMode = 0;      // 0 smart, 1 major only, 2 off
const labelOrder = bodies.slice().sort((a,b)=>a.lp-b.lp);
function updateLabels(){
  const W = window.innerWidth, H = window.innerHeight, rects = [];
  const order = locked ? [locked].concat(labelOrder.filter(b=>b!==locked)) : labelOrder;
  let shown = 0;
  for(const b of order){
    let ok = !(EXTRA && EXTRA.hideLabels()) && b.vis !== false && b.inFront && b.sx > -20 && b.sx < W+20 && b.sy > -10 && b.sy < H+10 && !b.hid;
    const must = b===locked || b.kind==='planet' || (labelMode < 2 && b.lp <= 1) || (labelMode === 0 && b.lp <= 2);
    if(ok){
      if(b===locked || b.kind==='planet') {}
      else if(labelMode === 2) ok = false;
      else if(labelMode === 1 && b.lp > 2) ok = false;
    }
    if(ok){
      const x = b.sx + Math.max(8, b.px+6), y = b.sy - 8, w = b.labelW, h = 15;
      if(!must){
        if(shown >= 48) ok = false;
        else for(let i=0;i<rects.length;i++){ const r = rects[i]; if(x < r[0]+r[2]+2 && x+w+2 > r[0] && y < r[1]+r[3]+1 && y+h+1 > r[1]){ ok = false; break; } }
      }
      if(ok){ rects.push([x,y,w,h]); shown++; b.label.style.transform = 'translate('+x.toFixed(0)+'px,'+y.toFixed(0)+'px)'; }
    }
    if(ok !== b.labelOn){ b.label.style.display = ok ? 'block' : 'none'; b.labelOn = ok; }
    b.label.classList.toggle('sel', b===locked);
  }
}

// ================================================================================================
//  SIM CONTROLS
// ================================================================================================
const speedEl = $('speed'), speedVal = $('speed-val'), dateInput = $('date-input');
const DEFAULT_SPEED = 40;
let simDaysPerSec = 1, paused = false, timeDir = 1;
function setSpeedFromSlider(v){
  simDaysPerSec = Math.min(1000, Math.pow(10, v*0.079365)/86400);       // slider maximum = 1,000 days per second
  const sec = simDaysPerSec*86400, d = simDaysPerSec;
  const txt = sec < 1.06 ? 'REAL TIME · 1 s/s' : sec < 60 ? Math.round(sec)+' s/s' : sec < 3600 ? (sec/60 < 10 ? (sec/60).toFixed(1) : Math.round(sec/60))+' min/s' : sec < 86400 ? (sec/3600 < 10 ? (sec/3600).toFixed(1) : Math.round(sec/3600))+' hr/s' : (d < 10 ? d.toFixed(1) : fmt(Math.round(d)))+' days/s';
  speedVal.textContent = txt;
  const a = $('surf-speed'), b = $('surf-speed-val'); if(a){ a.value = v; b.textContent = txt; }
}
speedEl.addEventListener('input', e=>setSpeedFromSlider(+e.target.value));
$('surf-speed').addEventListener('input', e=>{ speedEl.value = e.target.value; setSpeedFromSlider(+e.target.value); });
setSpeedFromSlider(DEFAULT_SPEED);
function togglePause(){
  paused = !paused;
  const pb = $('btn-pause'); pb.textContent = paused ? 'RESUME' : 'PAUSE'; pb.classList.toggle('active', paused);
  const sp = $('surf-pause'); sp.textContent = paused ? 'RESUME' : 'PAUSE'; sp.classList.toggle('active', paused);
  updateHud();
}
$('btn-pause').addEventListener('click', togglePause);
$('surf-pause').addEventListener('click', togglePause);
function setReverse(on){
  timeDir = on ? -1 : 1;
  const b = $('btn-rev'); b.classList.toggle('active', on); b.textContent = on ? '▶ FORWARD' : '◀ REVERSE';
  updateHud();
}
$('btn-rev').addEventListener('click', ()=>setReverse(timeDir > 0));
function setSimJD(jd){ simJD = Math.max(JD_MIN, Math.min(JD_MAX, jd)); updatePositions(); }
dateInput.addEventListener('change', ()=>{ const jd = jdOfDate(dateInput.value); if(isFinite(jd)) setSimJD(jd); });
function goNow(){ setSimJD(jdNow()); showToast('BACK TO TODAY'); }
$('btn-now').addEventListener('click', goNow); $('surf-now').addEventListener('click', goNow);

function applyOrbitVisibility(){
  orbitGroup.visible = orbitMode < 2 && !surf;
  moons.forEach(m=>{ m.line.visible = orbitMode === 0; });
  hiLine.visible = orbitMode < 2 && !!(locked && locked.kind==='moon');
  $('btn-orbits').textContent = 'ORBITS: ' + ['ALL','SELECTED','OFF'][orbitMode];
}
$('btn-orbits').addEventListener('click', ()=>{ orbitMode = (orbitMode+1)%3; setHighlight(locked); });
$('btn-labels').addEventListener('click', ()=>{ labelMode = (labelMode+1)%3; $('btn-labels').textContent = 'LABELS: ' + ['SMART','MAJOR','OFF'][labelMode]; });
$('btn-rings').addEventListener('click', ()=>{ ringsOn = !ringsOn; ringMesh.visible = ringsOn; if(RINGX.show) RINGX.show(ringsOn); $('btn-rings').textContent = 'RINGS: ' + (ringsOn ? 'ON' : 'OFF'); });
function toggleHud(){
  document.body.classList.toggle('hud-hidden');
}
// AUTO SPIN: each press moves on to the next speed: off, 1x, 1.5x, 2x, then off again
const SPIN_SPEED = 0.08;       // radians per second at 1x (one turn in about 80 seconds)
const SPIN_LEVELS = [0, 1, 1.5, 2];
let spinLevel = 0;
$('btn-spin').addEventListener('click', ()=>{ spinLevel = (spinLevel+1) % SPIN_LEVELS.length; const v = SPIN_LEVELS[spinLevel]; $('btn-spin').textContent = 'AUTO SPIN: ' + (v ? v+'x' : 'OFF'); });
const dockToggle = $('dock-toggle');
function setDock(on){
  dockEl.classList.toggle('open', on); dockToggle.classList.toggle('active', on);
  dockToggle.textContent = on ? '✕' : '⚙'; dockToggle.setAttribute('aria-expanded', on);
  if(on && isMobile()) setMobilePanel(false);
}
dockToggle.addEventListener('click', ()=>setDock(!dockEl.classList.contains('open')));
renderer.domElement.addEventListener('pointerdown', ()=>{ if(isMobile() && dockEl.classList.contains('open')) setDock(false); });
let toastTimer = null;
function showToast(msg){
  const t = $('toast'); t.classList.remove('left'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(()=>t.classList.remove('on'), 2600);
}
function resetView(){
  if(surf) exitSurface(true);
  deselect(true); follow = null; labelMode = 0; orbitMode = 0; ringsOn = true; ringMesh.visible = true; if(RINGX.show) RINGX.show(true);
  $('btn-labels').textContent = 'LABELS: SMART'; $('btn-rings').textContent = 'RINGS: ON';
  camFocus.set(0,0,0); lockOffset.set(0,0,0);
  targetRadius = DEFAULT_RADIUS; targetTheta = DEFAULT_THETA; targetPhi = DEFAULT_PHI;
  if(paused) togglePause(); if(timeDir < 0) setReverse(false);
  speedEl.value = DEFAULT_SPEED; setSpeedFromSlider(DEFAULT_SPEED);
  setSimJD(jdNow()); setHighlight(null);
  showCategory(null);
}
$('btn-reset').addEventListener('click', resetView);

// ---------- SHARE ----------
function buildShareURL(){
  const p = new URLSearchParams(), tgt = locked || follow;
  if(tgt) p.set('t', tgt.name);
  p.set('d', dateOfJD(simJD).toISOString().slice(0,16));
  p.set('z', camRadius.toPrecision(5)); p.set('th', camTheta.toFixed(3)); p.set('ph', camPhi.toFixed(3));
  if(!tgt){ p.set('fx', camFocus.x.toPrecision(6)); p.set('fy', camFocus.y.toPrecision(6)); p.set('fz', camFocus.z.toPrecision(6)); }
  p.set('s', speedEl.value);
  if(paused) p.set('p','1'); if(timeDir < 0) p.set('rv','1');
  return location.origin + location.pathname + '#' + p.toString();
}
function copyText(s){
  if(navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(s);
  return new Promise((res, rej)=>{
    const ta = document.createElement('textarea'); ta.value = s; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try{ document.execCommand('copy') ? res() : rej(); }catch(e){ rej(e); }
    ta.remove();
  });
}
$('btn-share').addEventListener('click', ()=>{
  const url = buildShareURL();
  copyText(url).then(()=>showToast('LINK COPIED — THIS EXACT VIEW & DATE'), ()=>{ history.replaceState(null, '', url); showToast('COPY THE LINK FROM YOUR ADDRESS BAR'); });
});
function applyHash(){
  if(location.hash.length < 2) return false;
  let p; try{ p = new URLSearchParams(location.hash.slice(1)); }catch(e){ return false; }
  if(!p.has('t') && !p.has('d') && !p.has('z')) return false;
  const num = k => { const v = parseFloat(p.get(k)); return isFinite(v) ? v : null; };
  const d = p.get('d');
  if(d){ const ms = Date.parse(d+'Z'); if(isFinite(ms)) setSimJD(ms/86400000 + 2440587.5); }
  const s = num('s'); if(s!=null){ speedEl.value = Math.max(0, Math.min(100, s)); setSpeedFromSlider(+speedEl.value); }
  if(p.get('p')==='1') togglePause();
  if(p.get('rv')==='1') setReverse(true);
  updatePositions();
  const t = p.get('t'), b = t ? bodies.find(x=>x.name===t) : null;
  if(b){ selectBody(b); lockOffset.set(0,0,0); b.worldPos(camFocus); }
  else { const fx = num('fx'), fy = num('fy'), fz = num('fz'); if(fx!=null && fy!=null && fz!=null) camFocus.set(fx, fy, fz); }
  const z = num('z'), th = num('th'), ph = num('ph');
  if(z!=null && z>0) camRadius = targetRadius = Math.min(2.5e5, Math.max(1e-5, z));
  if(th!=null) camTheta = targetTheta = th;
  if(ph!=null) camPhi = targetPhi = ph;
  return true;
}

// ---------- CREDITS ----------
const creditsBox = $('creditsbox');
$('btn-credits').addEventListener('click', ()=>creditsBox.classList.toggle('show'));
$('creditsx').addEventListener('click', ()=>creditsBox.classList.remove('show'));

// ================================================================================================
//  THE VIEW FROM A MOON: stand on the the planet-facing side and look up. Moons are tidally locked,
//  so the planet hangs fixed in the sky while the Sun, the stars and the other moons wheel past.
// ================================================================================================
const surfGoto = $('surf-goto'), surfFind = $('surf-find'), surfLat = $('surf-lat'), surfLon = $('surf-lon'), surfCap = $('surfcap'), surfNav = $('surfnav'), surfFaceBtn = $('surf-face');
const moonOptionsHtml = GROUP_ORDER.map(g=>'<optgroup label="'+g.toUpperCase()+'">'+moons.filter(m=>m.group===g).map(m=>'<option>'+m.name+'</option>').join('')+'</optgroup>').join('');
surfGoto.innerHTML = `<optgroup label="PLANET"><option>${PU}</option></optgroup>` + moonOptionsHtml;
surfFind.innerHTML = `<option value="">SELECT…</option><optgroup label="PLANET"><option>${PU}</option></optgroup>` + moonOptionsHtml;
const sfN = new THREE.Vector3(), sfT = new THREE.Vector3(), sfE = new THREE.Vector3(), sfD = new THREE.Vector3(), sfFwd = new THREE.Vector3(), sfRight = new THREE.Vector3(), sfDir = new THREE.Vector3();
const sfNl = new THREE.Vector3(), sfEl = new THREE.Vector3(), sfTl = new THREE.Vector3(), sfPl = new THREE.Vector3(), sfP = new THREE.Vector3(), sfQ = new THREE.Quaternion(), sfS = new THREE.Vector3();
const PL_OBS_ALT = 150*KM_U, WALK_H = 1.7e-6;       // hovering 150 km above the planet's cloud tops; standing 1.7 m above a moon's ground
const surfQuat = b => b === planetBody ? plMesh.quaternion : b.mesh.quaternion;

// ---------------- the ground you stand on: procedural landscapes for the moons listed in WORLD.landKind ----------------
// The ground colour at each point comes from the same painted map as the moon's globe, so what you see below you matches the map; the relief and detail are generated.
const LAND_KIND = Object.assign({}, WORLD.landKind);       // note: 0 is a real value, so always test with !== undefined
const LAND_TEX = Object.fromEntries(Object.keys(LAND_KIND).map(n=>[n, PAINT.moons[n]]));
// every moon the page has no landscape of its own for gets the plain rocky ground of a small world (kind ROCKY), in the same colours as its globe
const ROCKY = 100;
moons.forEach(m=>{
  if(LAND_KIND[m.name] !== undefined) return;
  LAND_KIND[m.name] = ROCKY;
  LAND_TEX[m.name] = (PAINT.moonFor ? PAINT.moonFor(m.name, m.d) : PAINT.moons[m.name]) || genericFnFor(groupTint(m.color));
});
const lh2 = (x,y)=>{ const v = Math.sin(x*127.1+y*311.7)*43758.5453; return v-Math.floor(v); };
function ln2(x,y){ const xi=Math.floor(x), yi=Math.floor(y); let fx=x-xi, fy=y-yi; fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy);
  const a=lh2(xi,yi), b=lh2(xi+1,yi), c=lh2(xi,yi+1), d=lh2(xi+1,yi+1); return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy; }
function lfb(x,y,o){ let t=0,a=0.5,n=0; for(let i=0;i<o;i++){ t+=a*ln2(x,y); n+=a; x*=2.03; y*=2.03; a*=0.5; } return t/n; }
const lsm = (a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };
const LO = {h:0, br:0, dk:0, ln:0, a:0, b:0, c:0};
// LO channels:  h = height (m),  br = bright frost / ray ejecta,  dk = dark floor,  ln = grooves and ridges,  a, b, c = extra masks. What each means is up to the page's landscape code.
// impact craters of one size class on a jittered grid: a bowl (flat-floored with a central peak when cp is set), a raised rim, an ejecta apron and bright fresh ejecta
function craterLayer(X, Z, cell, prob, rmin, rmax, depth, rim, fresh, seed, cp, dust){
  const ci = Math.floor(X/cell), cj = Math.floor(Z/cell);
  for(let di=-1; di<=1; di++) for(let dj=-1; dj<=1; dj++){
    const i = ci+di, j = cj+dj;
    if(lh2(i*1.37+seed, j*2.11+seed*0.7) > prob) continue;
    const cx = (i+lh2(i+seed*3.1, j*0.7+1.3))*cell, cz = (j+lh2(i*0.9+5.7, j+seed*2.3))*cell;
    const rad = cell*(rmin+(rmax-rmin)*lh2(i*3.3+seed, j*1.9+9.1)), d = Math.hypot(X-cx, Z-cz)/rad;
    if(d > 2.4) continue;
    if(d < 1){
      LO.h -= depth*rad*(cp ? Math.min(1-d*d, 0.7) : 1-d*d);
      if(dust) LO.a = Math.max(LO.a, dust*(1-lsm(0.5, 0.98, d)));
    }
    if(cp) LO.h += cp*rad*Math.exp(-(d/0.11)*(d/0.11));
    LO.h += rim*rad*Math.exp(-((d-1)/0.13)*((d-1)/0.13)) + (d > 1 ? 0.22*rim*rad*Math.exp(-(d-1)*2.4) : 0);
    if(d > 0.85) LO.br += fresh*Math.exp(-(d-0.85)*1.7)*(0.5+0.5*lh2(i+3.3, j+7.7));
  }
}
// nearest and second-nearest point of a jittered grid: rafts of broken ice
const VO = {d1:0, d2:0, id:0, px:0, pz:0};
function voro(X, Z, cs){
  const ci = Math.floor(X/cs), cj = Math.floor(Z/cs); let d1 = 1e9, d2 = 1e9, bi = 0, bj = 0, bx = 0, bz = 0;
  for(let di=-1; di<=1; di++) for(let dj=-1; dj<=1; dj++){
    const i = ci+di, j = cj+dj, px = (i+0.15+0.7*lh2(i*1.3+0.5, j*0.7+2.1))*cs, pz = (j+0.15+0.7*lh2(i*0.9+7.7, j*1.7+3.3))*cs, d = Math.hypot(X-px, Z-pz);
    if(d < d1){ d2 = d1; d1 = d; bi = i; bj = j; bx = px; bz = pz; } else if(d < d2) d2 = d;
  }
  VO.d1 = d1; VO.d2 = d2; VO.id = lh2(bi*2.9+1.1, bj*3.7+0.3); VO.px = bx; VO.pz = bz;
}
// --- Features that exist at one place only, laid out in the same flat map the ground uses (x east, z south, metres). The default landing spot is 40°E and 50° north or south,
//     so each of these has a copy near both of those spots: whichever pole the Sun is over, something to see is in view when you arrive.
const LAND_SITES = R => [1,-1].map(s => ({ x:40*DEG*Math.cos(50*DEG)*R, z:-s*50*DEG*R }));
// distance (metres) from a point to the nearest contour line of a smooth noise field: long, winding canyons and ridges of any width
function lineDist(X, Z, S, o, oct){
  const e = S*0.004, f = lfb(X/S+o, Z/S, oct), g = Math.hypot((lfb((X+e)/S+o, Z/S, oct)-f)/e, (lfb(X/S+o, (Z+e)/S, oct)-f)/e) + 1e-9;
  return Math.abs(f-0.5)/g;
}
// the landscapes are the page's own code (WORLD.land), using these helpers
const TERRAIN = WORLD.land({LO, VO, DEG, lh2, ln2, lfb, lsm, craterLayer, voro, lineDist, LAND_SITES, mix});
// the rocky ground: rough, broken, with craters of every size. On the tiniest moons the big shapes are left out and the hills are low. R is the moon's radius in metres.
function rockyGround(X, Z, r, R){
  LO.h += (lfb(X/4000 + 3.1, Z/4000, 4)-0.5)*Math.min(340, R*0.008);
  // the noise is turned between scales so its grid never lines up into straight ridges
  LO.h += (lfb((X*0.8-Z*0.6)/190, (X*0.6+Z*0.8)/190, 3)-0.5)*Math.min(17, R*0.008);
  LO.h += (lfb((X*0.28+Z*0.96)/34, (Z*0.28-X*0.96)/34, 3)-0.5)*2.8;
  // [cell size, share of cells with a crater, smallest, largest (of the cell), depth, rim, bright ejecta, seed, only within this distance]
  for(const [cell, prob, rmin, rmax, depth, rim, fresh, seed, near] of [[6000, 0.45, 0.1, 0.32, 0.12, 0.05, 0.64, 170, 1e9], [1500, 0.5, 0.12, 0.34, 0.2, 0.07, 0.4, 171, 1e9],
      [480, 0.58, 0.12, 0.34, 0.24, 0.08, 0.4, 172, 1e9], [160, 0.63, 0.1, 0.34, 0.3, 0.09, 0.56, 173, 1e9], [55, 0.63, 0.1, 0.34, 0.34, 0.1, 0.56, 174, 2500], [19, 0.63, 0.1, 0.34, 0.34, 0.1, 0.48, 175, 500]])
    if(cell < R*0.6 && r < near) craterLayer(X, Z, cell, prob, rmin, rmax, depth, rim, fresh, seed);
}
let landR0 = 1000;       // the radius, in metres, of the moon whose ground is being built
function landSample(kind, X, Z, r){
  LO.h = 0; LO.br = 0; LO.dk = 0; LO.ln = 0; LO.a = 0; LO.b = 0; LO.c = 0;
  const far = lsm(25, 600, r);
  if(kind === ROCKY) rockyGround(X, Z, r, landR0); else TERRAIN(kind, X, Z, r, far);
  return LO.h;
}
const L_NR = 150, L_NS = 170, L_RMAX = 220000;
const landPos = new Float32Array(L_NR*L_NS*3), landCol = new Float32Array(L_NR*L_NS*3), landAux = new Float32Array(L_NR*L_NS*3), landAux2 = new Float32Array(L_NR*L_NS*3);
const landR = new Float32Array(L_NR), landCs = new Float32Array(L_NS), landSn = new Float32Array(L_NS);
const landGeo = new THREE.BufferGeometry();
(function(){
  const idx = [];
  for(let i=0;i<L_NR;i++) landR[i] = i === 0 ? 0 : 3 + L_RMAX*Math.pow(i/(L_NR-1), 3.4);
  for(let j=0;j<L_NS;j++){ const a = j/L_NS*TWO_PI; landCs[j] = Math.cos(a); landSn[j] = Math.sin(a); }
  for(let i=0;i<L_NR-1;i++) for(let j=0;j<L_NS;j++){ const a=i*L_NS+j, b=i*L_NS+(j+1)%L_NS, c=(i+1)*L_NS+j, d=(i+1)*L_NS+(j+1)%L_NS; idx.push(a,b,c,b,d,c); }
  landGeo.setAttribute('position', new THREE.BufferAttribute(landPos,3)); landGeo.setAttribute('aCol', new THREE.BufferAttribute(landCol,3)); landGeo.setAttribute('aAux', new THREE.BufferAttribute(landAux,3)); landGeo.setAttribute('aAux2', new THREE.BufferAttribute(landAux2,3));
  landGeo.setIndex(idx);
})();
// The rocky ground gets its own, much tighter rings: the horizon of a small moon is close, so all the detail goes close by
let SMALL_RMAX = 9000; const SMALL_POW = 2.9;      // SMALL_RMAX: how far the ground reaches; less on the tiniest moons (see setRings)
const landRS = new Float32Array(L_NR);
function setRings(R){       // beyond about one radius the ground has curved out of sight
  SMALL_RMAX = Math.max(80, Math.min(9000, R));
  for(let i=0;i<L_NR;i++) landRS[i] = i === 0 ? 0 : 3 + SMALL_RMAX*Math.pow(i/(L_NR-1), SMALL_POW);
}
let gRmax = L_RMAX, gPow = 3.4, landCl0 = 1;       // the ring spacing of the ground now drawn, and the fixed cosine that keeps a tiny moon's features from sliding as you walk
// how high the ground hides the sky from each point, in 8 directions (tangent of the angle), so the Sun can cast real shadows as it moves
const landH0a = new Float32Array(L_NR*L_NS*4), landH1a = new Float32Array(L_NR*L_NS*4), jobH0 = new Float32Array(L_NR*L_NS*4), jobH1 = new Float32Array(L_NR*L_NS*4);
const oH0 = new Float32Array(L_NR*L_NS*4), oH1 = new Float32Array(L_NR*L_NS*4);
landH0a.fill(-10); landH1a.fill(-10);
landGeo.setAttribute('aHor0', new THREE.BufferAttribute(landH0a,4)); landGeo.setAttribute('aHor1', new THREE.BufferAttribute(landH1a,4));
function ringH(P, rmax, pow, x, z){       // height of a ground buffer at any point
  const r = Math.hypot(x, z), f = r <= 3 ? 0 : Math.min(L_NR-1.001, (L_NR-1)*Math.pow((r-3)/rmax, 1/pow));
  const i0 = Math.min(L_NR-2, Math.floor(f)), t = f - i0;
  let a = Math.atan2(z, x); if(a < 0) a += TWO_PI;
  const jf = a/TWO_PI*L_NS, j0 = Math.floor(jf)%L_NS, j1 = (j0+1)%L_NS, u = jf - Math.floor(jf);
  const h0 = P[(i0*L_NS+j0)*3+1]*(1-u) + P[(i0*L_NS+j1)*3+1]*u, h1 = P[((i0+1)*L_NS+j0)*3+1]*(1-u) + P[((i0+1)*L_NS+j1)*3+1]*u;
  return h0*(1-t) + h1*t;
}
const HOR_STEPS = [2.5, 6, 12, 24, 48, 100, 220, 480], HOR_CS = [], HOR_SN = [];
for(let k=0;k<8;k++){ HOR_CS.push(Math.cos(k*TWO_PI/8)); HOR_SN.push(Math.sin(k*TWO_PI/8)); }
function horizonRing(i){
  for(let j=0;j<L_NS;j++){
    const n = i*L_NS+j, x = jobPos[n*3], y = jobPos[n*3+1], z = jobPos[n*3+2];
    for(let k=0;k<8;k++){
      let m = -10;
      for(const d of HOR_STEPS){ const e = (ringH(jobPos, SMALL_RMAX, SMALL_POW, x + HOR_CS[k]*d, z + HOR_SN[k]*d) - y)/d; if(e > m) m = e; }
      if(k < 4) jobH0[n*4+k] = m; else jobH1[n*4+k-4] = m;
    }
  }
}

const landMat = new THREE.ShaderMaterial({
  extensions:{derivatives:true},
  uniforms:{ uObs:{value:new THREE.Vector3(0,1.7,0)}, uQ:{value:new THREE.Vector2(0,0)}, uFade:{value:1}, uSign:{value:1}, uSun:{value:new THREE.Vector3(0,1,0)}, uPl:{value:new THREE.Vector3(0,1,0)}, uPlK:{value:0}, uEcl:{value:1}, uPal:{value:0}, uRise:{value:1}, uTime:{value:0}, uFogCol:{value:new THREE.Vector3()}, uFogK:{value:0} },
  vertexShader:`
    #include <common>
#include <logdepthbuf_pars_vertex>

    attribute vec3 aCol; attribute vec3 aAux; attribute vec3 aAux2; attribute vec4 aHor0; attribute vec4 aHor1;
    varying vec4 vHor0; varying vec4 vHor1;
    varying vec3 vP; varying vec3 vNrm; varying vec3 vCol; varying vec3 vAux; varying vec3 vAux2;
    void main(){
      vHor0 = aHor0; vHor1 = aHor1; vP = position; vNrm = normal; vCol = aCol; vAux = aAux; vAux2 = aAux2;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
#include <logdepthbuf_vertex>

    }`,
  fragmentShader:`
    #include <common>
#include <logdepthbuf_pars_fragment>

    uniform vec3 uObs, uSun, uPl; uniform vec2 uQ; uniform float uFade, uSign; uniform float uPlK, uEcl, uPal, uRise, uTime; uniform vec3 uFogCol; uniform float uFogK;
    varying vec3 vP; varying vec3 vNrm; varying vec3 vCol; varying vec3 vAux; varying vec3 vAux2; varying vec4 vHor0; varying vec4 vHor1;
    float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
    float pits(vec2 p){       // one small impact pit in some cells of a grid: a bowl with a low rim
      vec2 i = floor(p), f = fract(p);
      if(h21(i + 17.3) > 0.55) return 0.0;
      float rad = 0.10 + 0.14*h21(i + 5.1);        // small enough that the rim never crosses into the next cell
      float d = length(f - (0.4 + 0.2*vec2(h21(i + 1.7), h21(i + 9.2))))/rad;
      return rad*((d < 1.0 ? d*d - 1.0 : 0.0) + 0.45*exp(-(d - 1.0)*(d - 1.0)*14.0));
    }
    float horizonAt(float az){       // az in eighths of a turn
      float h[8];
      h[0] = vHor0.x; h[1] = vHor0.y; h[2] = vHor0.z; h[3] = vHor0.w; h[4] = vHor1.x; h[5] = vHor1.y; h[6] = vHor1.z; h[7] = vHor1.w;
      float a = 0.0, b = 0.0;
      for(int k=0;k<8;k++){
        float w = mod(az - float(k) + 8.0, 8.0);
        if(w < 1.0){ a += h[k]*(1.0 - w); }
        if(w > 7.0){ a += h[k]*(w - 7.0); }
      }
      return a;
    }
    void main(){
#include <logdepthbuf_fragment>

      if(uFade < 1.0){          // while the ground is changing over, the old and new ground dissolve into each other pixel by pixel (they never share a pixel)
        float nz = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        if(uSign > 0.0 ? nz > uFade : nz <= uFade) discard;
      }
      vec3 n = normalize(vNrm);
      vec2 q = vP.xz + uQ;
      float d = length(vP - uObs);
      float near = 1.0 - smoothstep(40.0, 900.0, d), mid = 1.0 - smoothstep(300.0, 6000.0, d);
      // fine bumps from screen-space derivatives: pebbles, ripples and small craters that the mesh is too coarse to carry
      float hb = vn(q*0.6)*1.0 + vn(q*2.3)*0.5 + vn(q*7.0)*0.25;
      vec3 dx = dFdx(vP), dy = dFdy(vP); float hx = dFdx(hb), hy = dFdy(hb);
      vec3 r1 = cross(dy, n), r2 = cross(n, dx); float det = dot(dx, r1);
      n = normalize(abs(det)*n - sign(det)*(hx*r1 + hy*r2)*0.07*near);
      float m1 = vn(q*0.004), m2 = vn(q*0.05), m3 = vn(q*0.5), m4 = vn(q*3.2), m5 = vn(q*13.0);
      vec3 col = vCol * (0.9 + 0.2*m2) * mix(1.0, 0.78 + 0.45*(m4*0.6 + m5*0.4), mid);
      float slope = 1.0 - n.y;
      vec3 emis = vec3(0.0);
${WORLD.groundColours}
      if(uPal > 99.5){         // the rocky ground (ROCKY), whatever the page's colouring above did: a blanket of dust and grit, dotted with small pits
        vec2 q2 = mat2(0.8, 0.6, -0.6, 0.8)*q;
        // detail fades out as it gets too fine for the screen, judged by how much ground one pixel covers, so it never breaks into speckles
        float px = length(fwidth(q));
        float g1 = 1.0 - smoothstep(0.03, 0.10, px), g2 = 1.0 - smoothstep(0.12, 0.45, px), g3 = 1.0 - smoothstep(3.0, 14.0, d);
        float relief = pits(q2/1.3)*1.3*g1 + pits(q/5.5 + 31.0)*5.5*g2*0.8 + vn(q2*5.0)*0.05*g3 + vn(q*1.7)*0.12*g1;
        vec3 n0 = normalize(vNrm);
        float sx = dFdx(relief), sy = dFdy(relief);
        vec3 s1 = cross(dy, n0), s2 = cross(n0, dx); float dt2 = dot(dx, s1);
        n = normalize(abs(dt2)*n0 - sign(dt2)*(sx*s1 + sy*s2)*0.4);
        float blot = vn(q2*0.021)*0.6 + vn(q*0.11)*0.4;
        col = vCol*(0.80 + 0.45*blot);
        emis = vec3(0.0);
        col *= mix(1.0, 0.82 + 0.36*vn(q2*9.0), g3);
        col *= mix(1.0, 0.86 + 0.28*vn(q*2.1), g1);
        col = mix(col, min(col*2.2, vec3(0.80, 0.79, 0.77)), clamp(vAux.x, 0.0, 1.0)*0.5*(0.5 + vn(q*0.3)));
      }
      float sunL = max(dot(n, uSun), 0.0) * uRise * 1.3;      // uRise: daylight easing in and out (see landFrame)
      if(uPal > 99.5){
        float mu0 = max(dot(n, uSun), 0.0), mu = max(dot(n, normalize(uObs - vP)), 0.0);
        sunL = mix(mu0, 2.0*mu0/(mu0 + mu + 1e-4), 0.3) * uRise * 1.3;       // airless dust does not darken towards the horizon the way a smooth ball does
        float flatS = length(uSun.xz), az = mod(atan(uSun.z, uSun.x)*1.2732395 + 8.0, 8.0);
        float sh = smoothstep(-0.025, 0.025, uSun.y/max(flatS, 0.001) - horizonAt(az));       // is the Sun above the skyline seen from here?
        sunL *= sh;
      }
      vec3 light = sunL*vec3(1.0, 0.95, 0.88) + vec3(${WORLD.planetShine.map(v=>v.toFixed(3)).join(', ')})*max(dot(n, uPl), 0.0)*uPlK + vec3(0.09, 0.105, 0.14);
      ${WORLD.groundLightGlsl || ''}
      if(uPal > 99.5) light -= vec3(0.06, 0.07, 0.095);      // darker shadows on the rocky ground
      vec3 outc = col*light + emis;
      outc = mix(outc, uFogCol, 1.0 - exp(-length(vP - uObs)*uFogK));              // haze (only if a world turns it on)
      gl_FragColor = vec4(outc, 1.0);
    }`
});
const landMesh = new THREE.Mesh(landGeo, landMat); landMesh.frustumCulled = false; landMesh.visible = false; landMesh.scale.setScalar(1e-6);   // the mesh is in metres; one metre = 1e-6 scene units
scene.add(landMesh);

const L_TMP = [0,0,0], lq = new THREE.Vector3(), lE = new THREE.Vector3(), lT = new THREE.Vector3();
let landKey = '', landBuilt = 0, landDirty = false;
const landHor = new Float32Array(L_NS);       // for each compass direction, how high the ground's skyline rises above the level horizon (radians)
let landHorOn = false;
// The ground is rebuilt in slices: a job fills spare buffers a few milliseconds per frame, and the finished ground is swapped in at once, so flying and running never stall a frame.
const jobPos = new Float32Array(L_NR*L_NS*3), jobCol = new Float32Array(L_NR*L_NS*3), jobAux = new Float32Array(L_NR*L_NS*3), jobAux2 = new Float32Array(L_NR*L_NS*3);
let landHC = 0, landHorDirty = false;
let landQx = 0, landQz = 0, landH0 = 0;       // landH0: the height of the landing spot, which the gentle-start relief is scaled about
const landRelief = rl => 0.12 + 0.88*lsm(80, 1600, rl);
const rockyRelief = rl => 0.45 + 0.55*lsm(8, 90, rl);       // the rocky ground has its full relief close by       // where the middle of the drawn ground is, in metres east / south of the landing spot: the ground's fine pattern and relief are tied to the world, not to the mesh, so recentring changes nothing you can see
function landJobStart(b, lat, lon, cx, cz){
  cx = cx || 0; cz = cz || 0;
  const kind = LAND_KIND[b.name], R = b.rad*1e6;       // radius in metres
  const la = lat*DEG, lo = lon*DEG, cl = Math.cos(la), sl = Math.sin(la);
  const clw = kind === ROCKY ? landCl0 : cl, relief = kind === ROCKY ? rockyRelief : landRelief;
  landR0 = R; if(kind === ROCKY) setRings(R);
  const job = { b, lat, lon, kind, R, texFn: LAND_TEX[b.name], relief, rings: kind === ROCKY ? landRS : landR, i: 0, hi: 0, ox: lo*R*clw, oz: -la*R,
    nlx: cl*Math.cos(lo), nly: sl, nlz: -cl*Math.sin(lo), elx: -Math.sin(lo), elz: -Math.cos(lo), tlx: -sl*Math.cos(lo), tly: cl, tlz: sl*Math.sin(lo), cx: cx, cz: cz, qx: landQx + cx, qz: landQz + cz };
  const rq = Math.hypot(job.qx, job.qz), s0 = landSample(kind, job.ox, job.oz, rq);
  if(landQx === 0 && landQz === 0 && cx === 0 && cz === 0) landH0 = s0;       // a fresh landing
  job.hL = kind >= 2 ? landH0 : 0;
  job.hC = (s0 - job.hL)*(kind >= 2 ? relief(rq) : 1);
  return job;
}
function landJobRun(job, budgetMs){      // does as many rings as fit in the time given; true when the whole ground is done
  const t0 = performance.now(), { kind, R, ox, oz, hC, qx, qz, hL, texFn, nlx, nly, nlz, elx, elz, tlx, tly, tlz } = job;
  const rings = job.rings;
  landR0 = R;
  while(job.i < L_NR){
    const i = job.i, r = rings[i];
    // Far away the rings are wide apart. Each point there is the average of four samples spread over its own patch, so a thin ridge or canyon fades and
    // grows smoothly as the ground is rebuilt around you, instead of popping in or out depending on whether a ring happened to land on it.
    const far = false, ns = far ? 4 : 1;
    const dr = far ? 0.5*(landR[Math.min(L_NR-1, i+1)] - landR[i-1])*0.5 : 0, da = far ? r*Math.PI/L_NS*0.5 : 0;
    for(let j=0;j<L_NS;j++){
      const cs = landCs[j], sn = landSn[j], k = (i*L_NS+j)*3;
      let h = 0, a0 = 0, a1 = 0, a2 = 0, b0 = 0, b1 = 0, b2 = 0, c0 = 0, c1 = 0, c2 = 0;
      for(let m=0;m<ns;m++){
        const rr = r + (far ? (m & 1 ? dr : -dr) : 0), tt = far ? (m & 2 ? da : -da) : 0;
        const x = rr*cs - tt*sn, z = rr*sn + tt*cs;
        const rl = Math.hypot(x+qx, z+qz);       // distance from the landing spot
        h += i === 0 ? 0 : (landSample(kind, x+ox, z+oz, rl) - hL)*(kind >= 2 ? job.relief(rl) : 1) - hC;       // you land on a gentle spot, not inside a crater: the relief builds up with distance
        a0 += Math.min(1, LO.br); a1 += LO.dk; a2 += Math.min(1, LO.ln);
        b0 += Math.min(1, LO.a); b1 += Math.min(1, LO.b); b2 += LO.c;
        // the painted map's colour at the true place on the globe
        const px = nlx*R + elx*x + tlx*(-z), py = nly*R + tly*(-z), pz = nlz*R + elz*x + tlz*(-z), pl = Math.hypot(px,py,pz);
        const X = px/pl, Y = py/pl, Zc = pz/pl;
        texFn(X, Y, Zc, Math.asin(Y), Math.atan2(Zc, -X), L_TMP);       // the globe's own axes: the mesh's local frame
        c0 += L_TMP[0]; c1 += L_TMP[1]; c2 += L_TMP[2];
      }
      const inv = 1/ns, x = r*cs, z = r*sn;
      jobPos[k] = x; jobPos[k+1] = h*inv + (Math.sqrt(Math.max(0, R*R - r*r)) - R); jobPos[k+2] = z;       // the ground bends away with the curve of the moon
      jobAux[k] = a0*inv; jobAux[k+1] = a1*inv; jobAux[k+2] = a2*inv;
      jobAux2[k] = b0*inv; jobAux2[k+1] = b1*inv; jobAux2[k+2] = b2*inv;
      jobCol[k] = c0*inv; jobCol[k+1] = c1*inv; jobCol[k+2] = c2*inv;
    }
    job.i++;
    if(performance.now() - t0 > budgetMs) break;
  }
  if(job.i < L_NR) return false;
  if(kind !== ROCKY){ if(job.hi === 0){ jobH0.fill(-10); jobH1.fill(-10); job.hi = L_NR; } return true; }
  while(job.hi < L_NR){ horizonRing(job.hi++); if(performance.now() - t0 > budgetMs) break; }
  return job.hi >= L_NR;
}
function landSkyline(){
  for(let j=0;j<L_NS;j++){      // the skyline the ground actually draws: the highest angle to any ground point in this direction, from eye height
    let m = -1.5; for(let i=1;i<L_NR;i++){ const e = Math.atan2(landPos[(i*L_NS+j)*3+1] - 1.7, Math.hypot(landPos[(i*L_NS+j)*3], landPos[(i*L_NS+j)*3+2])); if(e > m) m = e; }
    landHor[j] = m;
  }
  landHorOn = true; landHorDirty = false;
}
// When the ground is rebuilt around you, the old ground stays for about a second and the new one dissolves in over it (a second mesh, drawn in the same place),
// so nothing pops: whatever differs between the two fades instead of snapping.
const oGeo = new THREE.BufferGeometry();
const oPos = new Float32Array(L_NR*L_NS*3), oCol = new Float32Array(L_NR*L_NS*3), oAux = new Float32Array(L_NR*L_NS*3), oAux2 = new Float32Array(L_NR*L_NS*3), oNrm = new Float32Array(L_NR*L_NS*3);
oGeo.setAttribute('position', new THREE.BufferAttribute(oPos,3)); oGeo.setAttribute('aCol', new THREE.BufferAttribute(oCol,3)); oGeo.setAttribute('aAux', new THREE.BufferAttribute(oAux,3)); oGeo.setAttribute('aAux2', new THREE.BufferAttribute(oAux2,3)); oGeo.setAttribute('normal', new THREE.BufferAttribute(oNrm,3));
oGeo.setAttribute('aHor0', new THREE.BufferAttribute(oH0,4)); oGeo.setAttribute('aHor1', new THREE.BufferAttribute(oH1,4));
oGeo.setIndex(landGeo.index);
const oMat = landMat.clone(); oMat.uniforms = Object.assign({}, landMat.uniforms, { uObs:{value:new THREE.Vector3()}, uQ:{value:new THREE.Vector2()}, uFade:{value:0}, uSign:{value:-1} });
const oldMesh = new THREE.Mesh(oGeo, oMat); oldMesh.frustumCulled = false; oldMesh.visible = false;
landMesh.add(oldMesh);
let landFade = 1, landOffX = 0, landOffY = 0, landOffZ = 0;       // where the old ground's middle sits in the new ground's frame
function landFadeStep(dt){
  if(landFade >= 1){ if(oldMesh.visible){ oldMesh.visible = false; landMat.uniforms.uFade.value = 1; } return; }
  landFade = Math.min(1, landFade + dt/0.9);
  landMat.uniforms.uFade.value = landFade; oMat.uniforms.uFade.value = landFade;
  if(landFade >= 1){ oldMesh.visible = false; landMat.uniforms.uFade.value = 1; }
}
// Boulders lie all over small worlds. They sit on a fixed grid tied to the ground, so the same rocks are there however you walk.
const rockMat = new THREE.ShaderMaterial({
  uniforms:{ uSun:landMat.uniforms.uSun, uRise:landMat.uniforms.uRise, uTint:{value:new THREE.Vector3(0.5,0.5,0.5)} },
  vertexShader:`
    #include <common>
    #include <logdepthbuf_pars_vertex>
    attribute float iLit;
    varying vec3 vN; varying vec3 vL; varying float vLit;
    void main(){
      vec4 p = instanceMatrix * vec4(position, 1.0);
      vN = mat3(instanceMatrix) * normal; vL = position*4.0 + instanceMatrix[3].xyz*0.1; vLit = iLit;
      gl_Position = projectionMatrix * modelViewMatrix * p;
      #include <logdepthbuf_vertex>
    }`,
  fragmentShader:`
    #include <common>
    #include <logdepthbuf_pars_fragment>
    uniform vec3 uSun, uTint; uniform float uRise;
    varying vec3 vN; varying vec3 vL; varying float vLit;
    float h(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7)))*43758.5453); }
    float vn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(mix(h(i), h(i+vec3(1,0,0)), f.x), mix(h(i+vec3(0,1,0)), h(i+vec3(1,1,0)), f.x), f.y),
                 mix(mix(h(i+vec3(0,0,1)), h(i+vec3(1,0,1)), f.x), mix(h(i+vec3(0,1,1)), h(i+vec3(1,1,1)), f.x), f.y), f.z); }
    void main(){
      #include <logdepthbuf_fragment>
      vec3 n = normalize(vN);
      vec3 col = uTint*(0.7 + 0.45*vn3(vL) + 0.25*vn3(vL*4.0));
      float sun = max(dot(n, uSun), 0.0)*uRise*1.3*smoothstep(-0.03, 0.03, uSun.y - vLit*length(uSun.xz));
      gl_FragColor = vec4(col*(sun*vec3(1.0, 0.95, 0.88) + vec3(0.03, 0.033, 0.044) + 0.03*uRise*max(-n.y*0.5 + 0.5, 0.0)), 1.0);
    }`
});
const ROCK_MAX = 700;
const rockSets = [0,1,2].map(v=>{
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.65 + 0.7*lh2(Math.round(x*50)+v*13.7 + Math.round(z*50)*0.31, Math.round(y*50)+v*5.3);
    p.setXYZ(i, x*k, y*k*0.72, z*k);
  }
  g.computeVertexNormals();
  g.setAttribute('iLit', new THREE.InstancedBufferAttribute(new Float32Array(ROCK_MAX), 1));
  const m = new THREE.InstancedMesh(g, rockMat, ROCK_MAX); m.frustumCulled = false; m.count = 0; landMesh.add(m);
  return m;
});
const rockObj = new THREE.Object3D();
function placeRocks(job){
  const sfLocalSun = landMat.uniforms.uSun.value;
  const count = [0,0,0];
  if(job.kind === ROCKY){
    let r = 0, g = 0, b = 0; const n0 = 40*L_NS;       // boulders take the average colour of the ground around you
    for(let i=0;i<n0;i++){ r += landCol[i*3]; g += landCol[i*3+1]; b += landCol[i*3+2]; }
    rockMat.uniforms.uTint.value.set(r/n0, g/n0, b/n0);
    const sd = 7.31;
    // [grid size, how far out, chance per cell, smallest, largest]  (metres)
    for(const [cell, reach, prob, smin, smax] of [[3.5, 40, 0.3, 0.07, 0.45], [13, 130, 0.35, 0.3, 1.8], [55, 420, 0.4, 1.2, 7]]){
      const far = Math.min(reach, gRmax*0.8);
      const i0 = Math.floor((job.ox - far)/cell), i1 = Math.floor((job.ox + far)/cell), j0 = Math.floor((job.oz - far)/cell), j1 = Math.floor((job.oz + far)/cell);
      for(let i=i0;i<=i1;i++) for(let j=j0;j<=j1;j++){
        if(lh2(i*1.13+sd, j*2.71+cell) > prob) continue;
        const x = (i + lh2(i+sd, j*0.37+1.9))*cell - job.ox, z = (j + lh2(i*0.53+4.4, j+sd))*cell - job.oz;
        if(Math.hypot(x, z) > far || Math.hypot(x+job.qx, z+job.qz) < 3) continue;
        const u = lh2(i*3.7+sd, j*1.3+8.8), size = smin + (smax - smin)*u*u*u;       // many small ones, few big ones
        const v = Math.floor(lh2(i+0.77, j*5.1+sd)*3), m = rockSets[v], n = count[v];
        if(n >= ROCK_MAX) continue;
        const y = ringH(landPos, gRmax, gPow, x, z) - size*0.2;
        rockObj.position.set(x, y, z);
        rockObj.rotation.set((lh2(i,j+sd)-0.5)*0.7, lh2(j,i+sd)*TWO_PI, (lh2(i+9,j)-0.5)*0.7);
        rockObj.scale.setScalar(size); rockObj.updateMatrix(); m.setMatrixAt(n, rockObj.matrix);
        // how high the hills stand towards the Sun from here, so a rock in a crater's shadow is dark too
        const ri = Math.round((L_NR-1)*Math.pow(Math.max(0, Math.hypot(x,z)-3)/gRmax, 1/gPow)), a = (Math.atan2(z, x) + TWO_PI) % TWO_PI;
        const vi = (Math.min(L_NR-1, ri)*L_NS + Math.round(a/TWO_PI*L_NS)%L_NS)*4;
        const az = (Math.atan2(sfLocalSun.z, sfLocalSun.x)/TWO_PI*8 + 8) % 8, k = Math.floor(az);
        m.geometry.attributes.iLit.array[n] = Math.max(-1, (k < 4 ? landH0a : landH1a)[vi + (k%4)]);
        count[v] = n+1;
      }
    }
  }
  rockSets.forEach((m,v)=>{ m.count = count[v]; m.instanceMatrix.needsUpdate = true; m.geometry.attributes.iLit.needsUpdate = true; });
}
function landJobFinish(job, skipHor, fade){     // swap the finished ground in
  if(fade){
    oH0.set(landH0a); oH1.set(landH1a); oPos.set(landPos); oCol.set(landCol); oAux.set(landAux); oAux2.set(landAux2); oNrm.set(landGeo.attributes.normal.array);
    for(const k of ['position','aCol','aAux','aAux2','normal','aHor0','aHor1']) oGeo.attributes[k].needsUpdate = true;
    oMat.uniforms.uQ.value.set(landQx, landQz);
    landOffX = -job.cx; landOffY = landHC - job.hC; landOffZ = -job.cz;
  }
  landPos.set(jobPos); landCol.set(jobCol); landAux.set(jobAux); landAux2.set(jobAux2);
  landGeo.attributes.position.needsUpdate = true; landGeo.attributes.aCol.needsUpdate = true; landGeo.attributes.aAux.needsUpdate = true; landGeo.attributes.aAux2.needsUpdate = true;
  landH0a.set(jobH0); landH1a.set(jobH1); landGeo.attributes.aHor0.needsUpdate = true; landGeo.attributes.aHor1.needsUpdate = true;
  landGeo.computeVertexNormals();
  if(job.kind === ROCKY){ gRmax = SMALL_RMAX; gPow = SMALL_POW; } else { gRmax = L_RMAX; gPow = 3.4; }
  landMat.uniforms.uPal.value = job.kind;
  landHC = job.hC; landQx = job.qx; landQz = job.qz; landMat.uniforms.uQ.value.set(landQx, landQz);
  if(skipHor){ landHorOn = false; landHorDirty = true; } else landSkyline();
  placeRocks(job);
  landFade = 1; oldMesh.visible = false; landMat.uniforms.uFade.value = 1;
  if(fade){ landFade = 0; oldMesh.visible = true; landMat.uniforms.uFade.value = 0; oMat.uniforms.uFade.value = 0; }
}
function buildLand(b, lat, lon){ landQx = landQz = 0; landCl0 = Math.max(0.02, Math.cos(lat*DEG)); const job = landJobStart(b, lat, lon); landJobRun(job, 1e9); landJobFinish(job, false); }
const sfBasis = new THREE.Matrix4();
function landFrame(b){       // place the ground patch under the camera and light it
  const key = b.name + '|' + surf.lat.toFixed(5) + '|' + surf.lon.toFixed(5);
  if(key !== landKey){
    const now = performance.now();
    if(landKey.split('|')[0] !== b.name || now - landBuilt > 70){ landKey = key; landBuilt = now; buildLand(b, surf.lat, surf.lon); }
  }
  landMesh.visible = true;
  landFadeStep(frameDt);
  // you may have walked away from the spot the mesh was built around (surf.wx east, surf.wz south, in metres) and may be in the air (surf.jy): slide the ground under the camera
  const gy = walkGround(b), eyeY = gy + surf.jy;
  landMesh.position.copy(sfN).multiplyScalar(-(WALK_H + eyeY*1e-6)).addScaledVector(sfE, -surf.wx*1e-6).addScaledVector(sfT, surf.wz*1e-6);
  landMat.uniforms.uObs.value.set(surf.wx, eyeY + 1.7, surf.wz);
  if(oldMesh.visible){ oldMesh.position.set(landOffX, landOffY, landOffZ); oMat.uniforms.uObs.value.set(surf.wx - landOffX, eyeY + 1.7 - landOffY, surf.wz - landOffZ); }
  landMesh.quaternion.setFromRotationMatrix(sfBasis.makeBasis(sfE, sfN, sfS.copy(sfT).negate()));
  const u = landMat.uniforms;
  u.uSun.value.set(sunDir.dot(sfE), sunDir.dot(sfN), -sunDir.dot(sfT));
  sfD.copy(b.wp).negate(); const dist = sfD.length(); sfD.multiplyScalar(1/dist);
  u.uPl.value.set(sfD.dot(sfE), sfD.dot(sfN), -sfD.dot(sfT));
  const phase = 0.5*(1 - sunDir.dot(sfD)), ang = PR_U/dist;      // how much of the planet is lit, and how big it looks
  u.uPlK.value = Math.min(0.12, 1.6*ang*ang*phase);
  u.uEcl.value = b.ecl;
  // Daylight eases in and out over about a second of real time. the planet's shadow swallows the Sun in a few minutes, so at fast time speeds
  // an eclipse would otherwise snap the ground from full daylight to black. (A sunset already fades by itself: the light follows the Sun's height.)
  const T = b.ecl*smooth(-0.03, -0.005, sunDir.dot(sfN));
  surf.rise = surf.rise == null ? T : surf.rise + (T - surf.rise)*(1 - Math.exp(-frameDt/1.2));
  u.uRise.value = surf.rise;
  u.uTime.value = performance.now()/1000;
}

// ---------------- walking: WASD to walk, Space to jump, Shift to run (Shift + Space jumps high) ----------------
const walkKeys = {};
const MOON_G = Object.assign({}, WORLD.gravity);          // surface gravity, m/s²
// for the rocky moons it is worked out from the size and the mass (or, where the mass is not known, a density of 1.3 g/cm³)
moons.forEach(m=>{
  if(MOON_G[m.name] !== undefined) return;
  const rm = m.d.diameterKm*500, mass = m.d.massE15kg != null ? m.d.massE15kg*1e15 : 4/3*Math.PI*rm*rm*rm*1300;
  MOON_G[m.name] = G_CONST*mass/(rm*rm);
});
const WALK_SPEED = 4.0, RUN_SPEED = 14.0;                                          // metres per second
function groundAt(wx, wz){      // height of the ground at a point (metres east, south of the mesh centre), read from the mesh that is drawn, so nothing sinks into it
  const r = Math.hypot(wx, wz);
  const f = r <= 3 ? 0 : Math.min(L_NR-1.001, (L_NR-1)*Math.pow((r-3)/gRmax, 1/gPow));
  const i0 = Math.min(L_NR-2, Math.floor(f)), t = f - i0;
  let a = Math.atan2(wz, wx); if(a < 0) a += TWO_PI;
  const jf = a/TWO_PI*L_NS, j0 = Math.floor(jf)%L_NS, j1 = (j0+1)%L_NS, u = jf - Math.floor(jf);
  const H = (i, j) => landPos[(i*L_NS+j)*3+1];
  const h0 = H(i0, j0)*(1-u) + H(i0, j1)*u, h1 = H(i0+1, j0)*(1-u) + H(i0+1, j1)*u;
  return h0*(1-t) + h1*t + 0.25;
}
function walkGround(b){ return groundAt(surf.wx, surf.wz); }

function walkReset(){ surf.job = null; surf.wx = surf.wz = surf.jy = surf.vx = surf.vy = surf.vz = 0; }
function walkStep(b, dt){
  if(surf.wx == null) walkReset();
  {
    const k = walkKeys, run = !!(k.ShiftLeft || k.ShiftRight);
    const fw = (k.KeyW ? 1 : 0) - (k.KeyS ? 1 : 0), rt = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0);
    const sy = Math.sin(surf.yaw), cy = Math.cos(surf.yaw);
    let dx = fw*sy + rt*cy, dz = -fw*cy + rt*sy; const n = Math.hypot(dx, dz); if(n > 0){ dx /= n; dz /= n; }
    const grounded = surf.jy <= 0 && surf.vy <= 0, speed = run ? RUN_SPEED : WALK_SPEED;
    if(grounded){ const a = 1 - Math.exp(-dt*9); surf.vx += (dx*speed - surf.vx)*a; surf.vz += (dz*speed - surf.vz)*a; }
    else if(n > 0){ const a = 1 - Math.exp(-dt*0.9); surf.vx += (dx*speed - surf.vx)*a; surf.vz += (dz*speed - surf.vz)*a; }   // a little steering in the air
    // on the small rocky moons a full jump would take you off the moon, so it is a small hop, and the pull is never taken as less than 0.02 so that you come down again
    const rocky = LAND_KIND[b.name] === ROCKY, g = rocky ? Math.max(0.02, MOON_G[b.name]) : MOON_G[b.name] || 1.5;
    if(k.Space && grounded && !walkKeys.jumpHeld){ surf.vy = rocky && g < 0.06 ? Math.sqrt(2*g*(run ? 6 : 1.5)) : (run ? 10 : 3.2); walkKeys.jumpHeld = true; }
    if(!k.Space) walkKeys.jumpHeld = false;
    if(!grounded){ surf.vy -= g*dt; surf.jy += surf.vy*dt; if(surf.jy <= 0){ surf.jy = 0; surf.vy = 0; } }
    else if(surf.vy > 0){ surf.jy += surf.vy*dt; surf.vy -= g*dt; }
    surf.wx += surf.vx*dt; surf.wz += surf.vz*dt;
  }
  const thr = 60;
  if(!surf.job && landFade >= 1 && Math.hypot(surf.wx, surf.wz) > thr){        // you have moved off the middle of the ground: start building new ground around where you are now
    const R = b.rad*1e6, cl = LAND_KIND[b.name] === ROCKY ? landCl0 : Math.max(0.02, Math.cos(surf.lat*DEG));
    const lat = Math.max(-89, Math.min(89, surf.lat - surf.wz/R/DEG));
    let lon = surf.lon + surf.wx/(R*cl)/DEG; if(lon > 180) lon -= 360; else if(lon < -180) lon += 360;
    surf.job = landJobStart(b, lat, lon, surf.wx, surf.wz);
  }
  if(surf.job){
    if(landJobRun(surf.job, Math.hypot(surf.wx - surf.job.cx, surf.wz - surf.job.cz) > 250 || Math.hypot(surf.wx, surf.wz) > 2.5*thr ? 14 : 5)){          // done: swap it in, and re-express where you are relative to the new centre (you have moved on meanwhile)
      const job = surf.job; surf.job = null;
      landJobFinish(job, false, true);
      surf.lat = job.lat; surf.lon = job.lon; surf.wx -= job.cx; surf.wz -= job.cz;
      landKey = b.name + '|' + surf.lat.toFixed(5) + '|' + surf.lon.toFixed(5); landBuilt = performance.now();
      setObserverUI();
    }
  }
}
window.addEventListener('keydown', e=>{
  if(!surf || !surf.land) return;
  if(e.target && (e.target.tagName === 'INPUT' && e.target.type !== 'range' || e.target.tagName === 'SELECT')) return;
  if(e.ctrlKey || e.metaKey || e.altKey) return;
  if(e.code === 'KeyW' || e.code === 'KeyA' || e.code === 'KeyS' || e.code === 'KeyD' || e.code === 'ShiftLeft' || e.code === 'ShiftRight'){ walkKeys[e.code] = true; }
  else if(e.code === 'Space'){ e.preventDefault(); walkKeys.Space = true; }
});
window.addEventListener('keyup', e=>{ if(e.code in walkKeys || e.code === 'Space') walkKeys[e.code] = false; });
window.addEventListener('blur', ()=>{ for(const c in walkKeys) walkKeys[c] = false; });

// ---------------- where you stand: a latitude and longitude on a moon, or on the planet's cloud tops ----------------
function surfFrame(){
  const b = surf.b, q = surfQuat(b), la = surf.lat*DEG, lo = surf.lon*DEG, cl = Math.cos(la), sl = Math.sin(la);
  sfNl.set(cl*Math.cos(lo), sl, -cl*Math.sin(lo));                       // local axes: x towards the planet, y north, longitude grows towards the right of the map
  sfEl.set(-Math.sin(lo), 0, -Math.cos(lo));
  sfTl.set(-sl*Math.cos(lo), cl, sl*Math.sin(lo));
  if(b === planetBody){
    sfPl.set(PR_U*sfNl.x, PR_POL*KM_U*sfNl.y, PR_U*sfNl.z);               // the oblate cloud tops
    sfN.set(sfNl.x/PR_U, sfNl.y/(PR_POL*KM_U), sfNl.z/PR_U).normalize();
  } else { sfPl.copy(sfNl).multiplyScalar(b.big ? b.rad : b.obsR); sfN.copy(sfNl); }
  sfN.applyQuaternion(q); sfE.copy(sfEl).applyQuaternion(q); sfT.copy(sfTl).applyQuaternion(q); sfP.copy(sfPl).applyQuaternion(q);
  sfFwd.copy(sfT);                                                         // yaw 0 = north, turning towards the east
  sfRight.crossVectors(sfFwd, sfN).normalize();
}
function surfaceCamera(){
  surfFrame();
  const b = surf.b, land = LAND_KIND[b.name] !== undefined;
  surf.land = land;
  const alt = b === planetBody ? PL_OBS_ALT : land ? WALK_H : 0;
  camFocus.copy(b === planetBody ? ZERO3 : b.wp).add(sfP).addScaledVector(sfN, alt);
  camera.position.set(0,0,0);
  const cp = Math.cos(surf.pitch), sp = Math.sin(surf.pitch);
  sfDir.copy(sfFwd).multiplyScalar(cp*Math.cos(surf.yaw)).addScaledVector(sfRight, cp*Math.sin(surf.yaw)).addScaledVector(sfN, sp);
  camera.up.copy(sfN);
  camera.lookAt(sfDir.x, sfDir.y, sfDir.z);
  const nearP = land ? 2e-7 : Math.max(1e-8, b.rad*2e-4);
  if(Math.abs(camera.near-nearP) > nearP*0.02 || camera.far < 4e6){ camera.near = nearP; camera.far = 6e6; camera.updateProjectionMatrix(); }
  if(land){ walkStep(b, frameDt); landFrame(b); } else landMesh.visible = false;
  camera.updateMatrixWorld();
}
const ZERO3 = new THREE.Vector3();
const clampN = v => v < -1 ? -1 : v > 1 ? 1 : v;
const fDir = new THREE.Vector3(), fLoc = new THREE.Vector3(), fO = new THREE.Vector3(), fZ = new THREE.Vector3(), fT = new THREE.Vector3(), fP = new THREE.Vector3(), fQ = new THREE.Quaternion();
let find = null;
function dirToTarget(t, out){ out.copy(t.wp); if(surf.b !== planetBody) out.sub(surf.b.wp); return out.normalize(); }   // the planet sits at the origin
function aimAt(out){       // yaw and pitch that point at the target now
  surfFrame(); dirToTarget(find.t, fDir);
  return {az: Math.atan2(fDir.dot(sfRight), fDir.dot(sfFwd)), el: Math.asin(clampN(fDir.dot(sfN)))};
}
function facePlanet(){
  if(surf.b === planetBody){ surf.yaw = Math.PI/2; surf.pitch = 0.45; return; }       // on the planet: look east, where the moons come up
  surfFrame(); sfD.copy(surf.b.wp).negate().normalize();
  surf.yaw = Math.atan2(sfD.dot(sfRight), sfD.dot(sfFwd)); surf.pitch = Math.max(-0.2, Math.min(1.5, Math.asin(clampN(sfD.dot(sfN)))));
  if(LAND_KIND[surf.b.name] !== undefined) surf.pitch = Math.min(surf.pitch, 0.30);       // keep the horizon and some ground in view, with the planet still above it
}
function updateSurfCap(){
  const b = surf.b, la = Math.round(surf.lat), lo = Math.round(surf.lon);
  const place = Math.abs(la)+'°'+(la >= 0 ? 'N' : 'S')+' '+Math.abs(lo)+'°'+(lo >= 0 ? 'E' : 'W');
  surfFaceBtn.textContent = b === planetBody ? '◎ RESET VIEW' : `◎ FACE ${PU}`; surfFaceBtn.title = b === planetBody ? 'Look east, where the moons come up' : `Turn back to ${PN}`;
  $('surf-lat-val').textContent = Math.abs(la)+'°'+(la >= 0 ? 'N' : 'S'); $('surf-lon-val').textContent = Math.abs(lo)+'°'+(lo >= 0 ? 'E' : 'W');
  if(b === planetBody){
    surfCap.innerHTML = `<div class="tg">HOVERING ABOVE</div><h3>${PU}</h3><p>CLOUD TOPS · `+place+` · MOONS RISE AND SET AS ${PU} SPINS</p><small>DRAG TO LOOK · SCROLL TO ZOOM · ESC TO LEAVE</small>`;
    return;
  }
  surfFrame(); sfD.copy(b.wp).negate().normalize();
  const alt = Math.asin(clampN(sfD.dot(sfN)))/DEG;
  surfCap.innerHTML = '<div class="tg">STANDING ON</div><h3>'+b.name+'</h3><p>'+place+' · '+(alt > 0.5 ? `${PU} STANDS `+Math.round(alt)+'° ABOVE THE HORIZON' : alt < -0.5 ? `${PU} IS BELOW THE HORIZON · THIS IS THE FAR SIDE` : `${PU} SITS ON THE HORIZON`)+'</p><small>'+(LAND_KIND[b.name] !== undefined ? 'WASD WALK · SPACE JUMP · SHIFT RUN / HIGH JUMP · ' : 'DRAG TO LOOK · SCROLL TO ZOOM · ')+'ESC LEAVE</small>';
}
const surfLL = $('surf-ll');
let llBlinkAt = 0;
surfLL.addEventListener('animationend', ()=>surfLL.classList.remove('blink'));
function blinkLL(){ const n = performance.now(); if(n - llBlinkAt < 500) return; llBlinkAt = n; surfLL.classList.remove('blink'); void surfLL.offsetWidth; surfLL.classList.add('blink'); }
function setObserverUI(quiet){ surfLat.value = surf.lat; surfLon.value = surf.lon; updateSurfCap(); if(!quiet) blinkLL(); }
function enterSurface(b){
  if(!b || (b.kind !== 'moon' && b !== planetBody)) return;
  const fromTour = !surf;
  if(!surf){ surf = {b, lat:0, lon:0, yaw:0, pitch:0, fov0:camera.fov}; }
  else surf.b = b;
  surf.rise = null;
  walkReset();
  if(b === planetBody){ surf.lat = 0; surf.lon = 0; } else if(WORLD.landingSpot){ [surf.lat, surf.lon] = WORLD.landingSpot; } else { surf.lat = (sunDir.dot(NORTH) >= 0 ? 1 : -1)*50; surf.lon = 40; }       // land on the side of the moon where the Sun is up: for most of the planet's year the Sun is near one pole
  landKey = ''; find = null; surfFind.value = '';
  document.body.classList.add('surf');
  surfCap.hidden = false; $('btn-exit-surf').hidden = false; surfNav.hidden = false;
  surfGoto.value = b.name; locked = b; follow = null;
  camera.fov = 60; camera.updateProjectionMatrix();
  orbitGroup.visible = false; hiLine.visible = false;
  facePlanet(); setObserverUI(true); setMobilePanel(false);
  if(fromTour) showToast('PRESS ESC TO LEAVE');
}
function exitSurface(quiet){
  if(!surf) return;
  const b = surf.b; surf = null; find = null; landMesh.visible = false; findRing.style.display = 'none';
  document.body.classList.remove('surf');
  surfCap.hidden = true; $('btn-exit-surf').hidden = true; surfNav.hidden = true;
  camera.fov = 50; camera.updateProjectionMatrix();
  applyOrbitVisibility();
  if(!quiet){ follow = b; locked = null; selectBody(b); lockOffset.set(0,0,0); b.worldPos(camFocus); camRadius = targetRadius = Math.max(b.rad*6, 1e-3); }
}
$('btn-exit-surf').addEventListener('click', ()=>exitSurface());
$('surf-face').addEventListener('click', ()=>{ if(surf){ find = null; surfFind.value = ''; facePlanet(); } });
surfLat.addEventListener('input', ()=>{ if(surf){ walkReset(); surf.lat = +surfLat.value; find = null; updateSurfCap(); } });
surfLon.addEventListener('input', ()=>{ if(surf){ walkReset(); surf.lon = +surfLon.value; find = null; updateSurfCap(); } });
surfGoto.addEventListener('change', ()=>{ const b = surfGoto.value === `${PU}` ? planetBody : moonByName[surfGoto.value]; if(b && surf){ enterSurface(b); } });

// ---------------- LOOK AT: point at a moon or the planet, and travel to where it is above the horizon if it is not ----------------
const findRing = document.createElement('div'); findRing.id = 'find-ring'; document.body.appendChild(findRing);
surfFind.addEventListener('change', ()=>{
  const name = surfFind.value; find = null; findRing.style.display = 'none';
  if(!name || !surf) return;
  const t = name === `${PU}` ? planetBody : moonByName[name];
  if(!t || t === surf.b){ if(t) showToast('YOU ARE STANDING ON '+name); surfFind.value = ''; return; }
  find = {t, trav:null, aim:null};
  surfFrame(); dirToTarget(t, fDir);
  fQ.copy(surfQuat(surf.b)).invert(); fZ.copy(fDir).applyQuaternion(fQ);          // the target's direction in the body's own frame = the spot where it stands overhead
  fO.set(sfNl.x, sfNl.y, sfNl.z);
  const alt = Math.asin(clampN(fZ.dot(fO)));
  if(alt < 3*DEG){       // below the horizon from here: slide to the nearest place where it stands 35 degrees up
    fT.copy(fO).addScaledVector(fZ, -fO.dot(fZ)); if(fT.lengthSq() < 1e-8) fT.set(fZ.y, -fZ.x, 0); fT.normalize();
    const dd = 55*DEG; fP.copy(fZ).multiplyScalar(Math.cos(dd)).addScaledVector(fT, Math.sin(dd));
    find.trav = {t0:performance.now(), O:fO.clone(), P:fP.clone(), ang:Math.acos(clampN(fO.dot(fP)))};
  } else { const a = aimAt(); let d = a.az - surf.yaw; d -= TWO_PI*Math.round(d/TWO_PI); find.aim = {t0:performance.now(), y0:surf.yaw, p0:surf.pitch, dy:d, dp:Math.max(0.03, a.el) - surf.pitch}; }
});
function updateFind(){
  if(!find || !surf) { findRing.style.display = 'none'; return; }
  if(find.trav){
    const T = find.trav, t = Math.min(1, (performance.now()-T.t0)/2300), e = -(Math.cos(Math.PI*t)-1)/2, a = T.ang*e, sa = Math.sin(T.ang);
    if(sa < 1e-6) fO.copy(T.P); else fO.copy(T.O).multiplyScalar(Math.sin(T.ang-a)/sa).addScaledVector(T.P, Math.sin(a)/sa);
    walkReset(); surf.lat = Math.max(-89.5, Math.min(89.5, Math.asin(clampN(fO.y))/DEG)); surf.lon = Math.atan2(-fO.z, fO.x)/DEG;
    surfLat.value = surf.lat; surfLon.value = surf.lon; updateSurfCap(); blinkLL();
    const ar = aimAt(); surf.yaw = ar.az; surf.pitch = Math.max(0.03, ar.el);
    if(t >= 1) find.trav = null;
  } else if(find.aim){
    const A = find.aim, t = Math.min(1, (performance.now()-A.t0)/1000), e = -(Math.cos(Math.PI*t)-1)/2;
    surf.yaw = A.y0 + A.dy*e; surf.pitch = A.p0 + A.dp*e; if(t >= 1) find.aim = null;
  }
  const t = find.t;
  if(t.inFront && t.sx > -20 && t.sx < window.innerWidth+20 && t.sy > -20 && t.sy < window.innerHeight+20 && !t.hid){
    const r = Math.max(15, (t.px||0)+9);
    findRing.style.display = 'block'; findRing.style.width = findRing.style.height = (r*2)+'px';
    findRing.style.transform = 'translate('+(t.sx-r).toFixed(1)+'px,'+(t.sy-r).toFixed(1)+'px)';
  } else findRing.style.display = 'none';
}


// ================================================================================================
//  SCREEN SPACE: projected positions, hiding moons behind the planet, markers, scale bar, HUD
// ================================================================================================
const scaleNote = $('scale-note'), scaleBarTxt = document.querySelector('#scalebar .txt'), scaleBarLine = document.querySelector('#scalebar .bar'), clockEl = $('clock');
const _rel = new THREE.Vector3(), _jc = new THREE.Vector3(), _dv = new THREE.Vector3(), _pr = new THREE.Vector3();
const _oc = new THREE.Vector3(), _rel2 = new THREE.Vector3();
function updateScreenSpace(){
  const W = window.innerWidth, H = window.innerHeight, ppuK = (H/2)/Math.tan(camera.fov/2*DEG);
  _jc.copy(camFocus).negate();
  const occl = moons.filter(m=>m.px > 3);                          // moons big enough on screen to hide what lies behind them                                    // the planet's centre, relative to the focus
  bodies.forEach(b=>{
    _rel.copy(b.wp).sub(camFocus);
    b.dist = _rel.distanceTo(camera.position);
    b.ppu = ppuK/Math.max(b.dist,1e-12);
    b.px = b.rad*b.ppu;
    _pr.copy(_rel).project(camera);
    b.sx = (_pr.x*0.5+0.5)*W; b.sy = (-_pr.y*0.5+0.5)*H;
    // is the camera's view of this moon blocked by the planet?
    b.hid = false;
    if(b.kind === 'moon'){
      _dv.copy(_rel).sub(camera.position); const L = _dv.length(); _dv.multiplyScalar(1/L);
      tmpA.copy(camera.position).sub(_jc);
      const bq = tmpA.dot(_dv), cq = tmpA.lengthSq() - PR_U*PR_U*0.99, disc = bq*bq - cq;
      if(disc > 0){ const t = -bq - Math.sqrt(disc); if(t > 0 && t < L) b.hid = true; }
      // behind another moon? the names and dots are drawn over the 3D scene, so they must be hidden explicitly
      if(!b.hid && occl.length){
        for(const o of occl){
          if(o === b || (surf && o === surf.b)) continue;
          _oc.copy(camera.position).sub(_rel2.copy(o.wp).sub(camFocus));
          const rr = o.big ? o.rad*0.99 : o.rad*0.85, bq2 = _oc.dot(_dv), d2 = bq2*bq2 - (_oc.lengthSq() - rr*rr);
          if(d2 > 0){ const t2 = -bq2 - Math.sqrt(d2); if(t2 > 0 && t2 < L){ b.hid = true; break; } }
        }
      }
      // standing on a moon: anything below that moon's horizon is out of sight. The dots and names are drawn over the scene, so hide them explicitly
      if(!b.hid && surf && surf.b !== planetBody && b !== surf.b){
        const dd = _rel.length();
        if(dd > 0 && _rel.dot(sfN)/dd < -Math.min(0.02, b.rad/dd)) b.hid = true;
        else if(landHorOn && landMesh.visible && !(surf.jy > 3) && Math.hypot(surf.wx||0, surf.wz||0) < 40){
          // behind the hills? compare the moon's height in the sky with the skyline of the ground drawn in that direction
          tmpA.copy(_rel).sub(camera.position); const vl = tmpA.length();
          if(vl > 0){
            const el = Math.asin(clampN(tmpA.dot(sfN)/vl)); let az = Math.atan2(-tmpA.dot(sfT), tmpA.dot(sfE)); if(az < 0) az += TWO_PI;
            const f = az/TWO_PI*L_NS, j0 = Math.floor(f)%L_NS, j1 = (j0+1)%L_NS, w = f - Math.floor(f), hor = landHor[j0]*(1-w) + landHor[j1]*w;
            if(el < hor - Math.min(0.02, b.rad/vl)) b.hid = true;
          }
        }
      }
    }
    // in front of the camera? (behind the camera projects to a mirrored point)
    tmpB.copy(_rel).sub(camera.position);
    b.inFront = tmpB.dot(tmpC.set(0,0,-1).applyQuaternion(camera.quaternion)) > 0;
    b.vis = b.kind==='moon' && b.inFront && !b.hid && b.sx > -30 && b.sx < W+30 && b.sy > -30 && b.sy < H+30;
  });
  moons.forEach((m,i)=>{
    m.mesh.visible = (m.px > 0.15 || m===locked) && !(surf && surf.land && surf.b === m);
    const dot = m.vis && m.px < 1.3;
    mkSize[i] = dot ? (m===locked ? 9 : m.lp < 3 ? 6 : 5) : 0;
    // paint the surface of a moon only once it is big enough on screen to matter
    if(!m.tex && m.px > 5){ m.tex = true; const f = genericFnFor(groupTint(m.color)); queueTex(256, 128, f, t=>{ m.mat.map = t; m.mat.color.set(0xffffff); m.mat.needsUpdate = true; m.baseCol.set(0xffffff); }, false); }
  });
  mkGeo.attributes.aSize.needsUpdate = true;
}
function updateHud(){
  const ppu = (window.innerHeight/2)/(camRadius*Math.tan(camera.fov/2*DEG));       // pixels per scene unit at the focus
  if(!surf){
    const spanKm = window.innerWidth/ppu/KM_U;
    scaleNote.textContent = 'TO SCALE — TRUE DISTANCES & SIZES · VIEW ≈ ' + (spanKm >= 1e5 ? fmt(Math.round(spanKm/1000)*1000) : fmt(Math.round(spanKm))) + ' km ACROSS';
    const targetKm = 130/ppu/KM_U;
    const km = nice125(targetKm), jr = km/PR_EQ;
    scaleBarLine.style.width = (km*KM_U*ppu).toFixed(0) + 'px';
    scaleBarTxt.textContent = fmt(km) + ' km' + (jr >= 0.5 && !isMobile() ? '  ·  ' + (jr >= 10 ? Math.round(jr) : jr.toFixed(1)) + ` ${PU} RADII` : '') + (isMobile() ? '' : '  ·  ' + fmtLight(km/C_KM_S) + ' of light');
  }
  const dte = dateOfJD(simJD), ok = isFinite(dte.getTime());
  const stamp = ok ? dte.toISOString().replace('T',' ').slice(0,16) : '—';
  clockEl.textContent = (paused ? '❚❚ PAUSED · ' : '') + (timeDir < 0 ? '◀ REVERSE · ' : '') + (isMobile() ? stamp : 'SIM DATE ' + stamp + (ok ? ' UTC' : ''));
  clockEl.classList.toggle('paused', paused);
  if(ok && document.activeElement !== dateInput){
    const y = dte.getUTCFullYear();
    if(y >= 1000 && y <= 9999){ const s = dte.toISOString().slice(0,10); if(dateInput.value !== s) dateInput.value = s; }
  }
}

// ================================================================================================
//  GUIDED TOUR (first visit)
// ================================================================================================
const TOUR_KEY = 'rv_'+WORLD.name.toLowerCase()+'_moons_tour_v1';
const TOUR_STEPS = WORLD.tour;
const tour = {active:false, i:0};
function showTourStep(){
  const s = TOUR_STEPS[tour.i], mob = isMobile(), hl = $('tour-hl');
  $('tour-n').textContent = 'STEP ' + (tour.i+1) + ' OF ' + TOUR_STEPS.length;
  $('tour-t').textContent = s.t; $('tour-b').textContent = (mob && s.bm) ? s.bm : s.b;
  $('tour-next').textContent = tour.i >= TOUR_STEPS.length-1 ? 'DONE' : 'NEXT ▸';
  if(s.dock && mob) setDock(true); else if(mob) setDock(false);
  const el = s.sel ? document.querySelector(s.sel) : null;
  if(el){
    const r = el.getBoundingClientRect();
    if(r.width > 0 && r.height > 0){ hl.style.display = 'block'; hl.style.left = (r.left-6)+'px'; hl.style.top = (r.top-6)+'px'; hl.style.width = (r.width+12)+'px'; hl.style.height = (r.height+12)+'px'; }
    else hl.style.display = 'none';
  } else hl.style.display = 'none';
  const tb = $('tour'); tb.classList.add('show');
  if(el && !mob){ const r = el.getBoundingClientRect(); tb.style.top = r.top > window.innerHeight/2 ? '30%' : '62%'; } else tb.style.top = '50%';
}
function startTour(){ tour.active = true; tour.i = 0; showTourStep(); }
function closeTour(){
  tour.active = false; $('tour').classList.remove('show'); $('tour-hl').style.display = 'none';
  try{ localStorage.setItem(TOUR_KEY, '1'); }catch(e){}
  if(isMobile()) setDock(false);
}
$('tour-next').addEventListener('click', ()=>{ if(tour.i >= TOUR_STEPS.length-1){ closeTour(); return; } tour.i++; showTourStep(); });
$('tour-skip').addEventListener('click', closeTour);
$('btn-tour').addEventListener('click', startTour);
window.addEventListener('resize', ()=>{ if(tour.active) showTourStep(); });

// ================================================================================================
//  KEYBOARD
// ================================================================================================
window.addEventListener('keydown', e=>{
  if(e.target && (e.target.tagName === 'INPUT' && e.target.type !== 'range' || e.target.tagName === 'SELECT')) return;
  if(e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if(k === 'Escape'){ if(creditsBox.classList.contains('show')) creditsBox.classList.remove('show'); else if(tour.active) closeTour(); else if(surf) exitSurface(); else if(locked) deselect(); }
  else if(k === ' '){ e.preventDefault(); if(!(surf && surf.land)) togglePause(); }
  else if(k === 'r' || k === 'R') setReverse(timeDir > 0);
  else if(k === 'h' || k === 'H') toggleHud();
  else if(k === 'o' || k === 'O'){ orbitMode = (orbitMode+1)%3; setHighlight(locked); }
  else if(k === 'l' || k === 'L') $('btn-labels').click();
  else if(k === 'ArrowRight' && !surf){ e.preventDefault(); stepSelection(1); }
  else if(k === 'ArrowLeft' && !surf){ e.preventDefault(); stepSelection(-1); }
});

// ================================================================================================
//  ANIMATE
// ================================================================================================
const clock = new THREE.Clock();
let frame = 0;
// a world's own extra objects (WORLD.extras): update() runs every frame, hideLabels() can hide the name labels
if(WORLD.extras) EXTRA = WORLD.extras({scene, skyScene, camera, sunDir, sfN, landMat, landMesh, oldMesh, moonByName, smooth, surf:()=>surf});
function animate(){
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05); frameDt = Math.max(dt, 1/240);
  if(!paused){
    simJD += dt*simDaysPerSec*timeDir;
    if(simJD > JD_MAX) simJD = JD_MIN + (simJD-JD_MAX);          // loops: after 2100 it carries on from 1800, and the other way round
    else if(simJD < JD_MIN) simJD = JD_MAX - (JD_MIN-simJD);
  }
  updatePositions();
  if(surf){ surfaceCamera(); }
  else {
    if(follow){
      lockOffset.multiplyScalar(Math.pow(0.85, dt*60));
      if(lockOffset.lengthSq() < 1e-16) lockOffset.set(0,0,0);
      follow.worldPos(tmpA); camFocus.copy(tmpA).add(lockOffset);
    }
    if(spinLevel && !dragging && !panning) targetTheta += dt*SPIN_SPEED*SPIN_LEVELS[spinLevel];
    updateCamera();
  }
  // floating origin: everything is placed relative to what the camera looks at, so tiny moons stay rock-steady
  plMesh.position.copy(camFocus).negate();
  ringMesh.position.copy(plMesh.position);
  if(RINGX.frame) RINGX.frame(plMesh.position, ringsOn, !!(surf && surf.b !== planetBody), camFocus.length()/KM_U);
  moons.forEach((m,i)=>{
    m.mesh.position.copy(m.wp).sub(camFocus);
    mkPos[i*3] = m.mesh.position.x; mkPos[i*3+1] = m.mesh.position.y; mkPos[i*3+2] = m.mesh.position.z;
  });
  mkGeo.attributes.position.needsUpdate = true;
  if(!surf && orbitMode < 2){ for(const m of moons){ if(orbitMode===0 || m===locked || m===follow) updateOrbitLine(m); } }
  starGroup.position.copy(camera.position);
  starGroup.scale.setScalar(Math.max(1, camera.near*3/2800));
  plTime.value = performance.now()/1000;
  updateSun();
  // up to 8 moons throw shadows on the planet's clouds
  for(let i=0;i<8;i++){ const m = shadowCasters[i]; occ[i].set(m.mesh.position.x, m.mesh.position.y, m.mesh.position.z, m.rad); }

  updateScreenSpace();
  updateLabels(); updateFind();
  runTex(texJobs.length && (texJobs[0] && texJobs[0].w >= 512) ? 6 : 4);
  if((++frame % 8) === 0){ updateHud(); updateLive(); }

  if(locked && !surf){
    tmpA.copy(locked.wp).sub(camFocus).project(camera);
    if(tmpA.z < 1 && tmpA.z > -1){
      reticle.style.display = 'block';
      reticle.style.left = ((tmpA.x*0.5+0.5)*window.innerWidth - 26)+'px';
      reticle.style.top = ((-tmpA.y*0.5+0.5)*window.innerHeight - 26)+'px';
    } else reticle.style.display = 'none';
  }
  if(EXTRA) EXTRA.update();
  renderer.clear(); renderer.render(skyScene, camera); renderer.clearDepth(); renderer.render(scene, camera);
}
window.addEventListener('resize', ()=>{
  camera.aspect = window.innerWidth/window.innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const _eqV = new THREE.Vector3();

// the planet lies on its side. For most of its 84-year orbit the Sun shines nearly straight down on one pole, and the moons, which circle its equator, never pass behind the planet.
// Only in the year or so around an equinox does the Sun lie in the plane of their orbits, so only then can they enter the planet's shadow or cast shadows on its clouds.
function sunPoleCos(jd){ planetHelio(jd, _eqV); return -_eqV.dot(POLE)/_eqV.length(); }      // 0 at an equinox
function nextEquinox(from){
  let a = from, fa = sunPoleCos(a);
  for(let k=0; k<2400; k++){
    let b = a + 20; const fb2 = sunPoleCos(b);
    if(fa*fb2 <= 0){
      for(let i=0; i<40; i++){ const m = (a+b)/2, fm = sunPoleCos(m); if(fa*fm <= 0) b = m; else { a = m; fa = fm; } }
      return (a+b)/2;
    }
    a = b; fa = fb2;
  }
  return null;
}
if($('btn-equinox')) $('btn-equinox').addEventListener('click', ()=>{
  let jd = nextEquinox(simJD + 5);
  if(jd == null || jd > JD_MAX) jd = nextEquinox(JD_MIN);
  if(jd == null) return;
  setSimJD(jd);
  showToast('EQUINOX · '+dateOfJD(simJD).toISOString().slice(0,7)+' · THE SUN NOW LIES IN THE PLANE OF THE '+WORLD.equinoxNote+' SHADOW. SLOW TIME DOWN TO WATCH.');
});

// ---------- START ----------
(function start(){
  // the opening view: the five big moons, seen a little above the planet's equator
  const dir = new THREE.Vector3().addScaledVector(U_AX, Math.cos(0.5)*Math.cos(0.7)).addScaledVector(V_AX, Math.cos(0.5)*Math.sin(0.7)).addScaledVector(POLE, Math.sin(0.5));
  camPhi = targetPhi = Math.acos(dir.dot(POLE));
  camTheta = targetTheta = Math.atan2(dir.dot(V_AX), dir.dot(U_AX));
  camRadius = targetRadius = DEFAULT_RADIUS;
  applyOrbitVisibility();
  updatePositions();
  updateCamera();
  updateHud();
  if(isMobile()) $('hint').firstChild.textContent = 'DRAG TO ROTATE · PINCH TO ZOOM · TAP A MOON';
  const shared = applyHash();
  animate();
  setTimeout(()=>{
    const ld = $('loading'); ld.style.transition = 'opacity .4s'; ld.style.opacity = '0';
    setTimeout(()=>ld.remove(), 450);
  }, 500);
  window.__sim = {walkState(){ return surf ? {wx:surf.wx,wz:surf.wz,jy:surf.jy,lat:surf.lat,lon:surf.lon,gy:groundAt(surf.wx,surf.wz),qx:landQx,qz:landQz,hc:landHC} : null; }, info(){ if(!surf) return null; const b=surf.b; surfFrame(); sfD.copy(b.wp).negate(); const d=sfD.length(); sfD.multiplyScalar(1/d); return {distKm:d*1000, angDiamDeg:2*Math.atan(PR_U/d)/DEG, altDeg:Math.asin(sfD.dot(sfN))/DEG, phasePct:100*0.5*(1-sunDir.dot(sfD)), sunAltDeg:Math.asin(sunDir.dot(sfN))/DEG, fov:camera.fov, h:innerHeight}; }, setView(y,p){ if(surf){ surf.yaw=y; surf.pitch=p; } }, setLL(a,o){ if(surf){ surf.lat=a; surf.lon=o; } }, setCam(r,ph,th){ targetRadius=camRadius=r; targetPhi=camPhi=ph; if(th!=null) targetTheta=camTheta=th; }, lookSun(){ if(!surf) return; surfFrame(); surf.yaw = Math.atan2(sunDir.dot(sfRight), sunDir.dot(sfFwd)); surf.pitch = Math.asin(Math.max(-1,Math.min(1,sunDir.dot(sfN)))); },
    focusSun(){ follow=null; deselect(true); camFocus.copy(sunDir).multiplyScalar(plSunAU*AU_U); targetRadius=camRadius=4000; }, moons, bodies, selectBody, get camRadius(){return camRadius;}, enterSurface, exitSurface, setSimJD, get simJD(){return simJD;}};
})();

})();
}, function(e){
  var ld=document.getElementById('loading'); if(ld){ ld.querySelector('.txt').textContent='COULD NOT LOAD '+WORLD.dataFile+' — OPEN THIS PAGE FROM A WEB SERVER, WITH THE data FOLDER NEXT TO IT'; var br=ld.querySelector('.bar'); if(br) br.style.display='none'; }
});
};
