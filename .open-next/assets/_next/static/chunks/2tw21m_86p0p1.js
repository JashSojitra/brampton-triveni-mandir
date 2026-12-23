(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,85454,a=>{"use strict";var b=a.i(43476),c=a.i(71645),d=a.i(75056),e=a.i(98903),f=a.i(90072),g=a.i(6742);let h=`
  uniform float uTime;
  uniform float uPixel;
  attribute float aSeed;
  attribute float aSize;
  varying float vSeed;
  varying float vSpin;
  void main() {
    vec3 p = position;
    float life = fract(uTime * (0.025 + aSeed * 0.03) + aSeed);
    p.y = mix(1.3, -1.3, life);
    p.x += sin(uTime * (0.5 + aSeed) + aSeed * 20.0) * 0.18 + life * 0.25;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixel * (2.0 / -mv.z);
    vSeed = aSeed;
    vSpin = uTime * (1.0 + aSeed * 2.0) + aSeed * 30.0;
  }
`,i=`
  varying float vSeed;
  varying float vSpin;
  void main() {
    vec2 q = gl_PointCoord - 0.5;
    float c = cos(vSpin), s = sin(vSpin);
    q = mat2(c, -s, s, c) * q;
    q.x *= 1.0 + 0.8 * abs(sin(vSpin * 0.7));   // tumbling: the petal flattens as it turns
    float d = length(q * vec2(1.0, 1.7));
    float a = smoothstep(0.42, 0.30, d);
    vec3 marigold = mix(vec3(0.91, 0.45, 0.10), vec3(0.98, 0.72, 0.16), vSeed);
    vec3 col = marigold * (0.75 + 0.35 * (0.5 - q.y));
    gl_FragColor = vec4(col, a * 0.95);
  }
`;function j({count:a}){let d=(0,c.useRef)(null),k=(0,c.useMemo)(()=>{let b=new f.ld,c=new Float32Array(3*a),d=new Float32Array(a),e=new Float32Array(a),h=(0,g.f)(108);for(let b=0;b<a;b++)c[3*b]=(2*h()-1)*2.2,c[3*b+2]=-.2-2.2*h(),d[b]=h(),e[b]=10+16*h();return b.setAttribute("position",new f.f5(c,3)),b.setAttribute("aSeed",new f.f5(d,1)),b.setAttribute("aSize",new f.f5(e,1)),b},[a]),l=(0,c.useMemo)(()=>({uTime:{value:0},uPixel:{value:1}}),[]);return(0,e.f)(a=>{d.current&&(d.current.uniforms.uTime.value=a.clock.elapsedTime,d.current.uniforms.uPixel.value=a.viewport.dpr)}),(0,b.jsx)("points",{geometry:k,children:(0,b.jsx)("shaderMaterial",{ref:d,vertexShader:h,fragmentShader:i,uniforms:l,transparent:!0,depthWrite:!1})})}a.s(["default",0,function(){let a=(0,c.useRef)(null),[e,f]=(0,c.useState)(!0),[g,h]=(0,c.useState)(70);return(0,c.useEffect)(()=>{h(window.innerWidth<768?28:70);let b=new IntersectionObserver(([a])=>f(a.isIntersecting));return a.current&&b.observe(a.current),()=>b.disconnect()},[]),(0,b.jsx)("div",{ref:a,className:"pointer-events-none absolute inset-0",children:(0,b.jsx)(d.f,{frameloop:e?"always":"never",dpr:[1,1.5],camera:{position:[0,0,2],fov:60},gl:{alpha:!0,antialias:!1,powerPreference:"low-power"},children:(0,b.jsx)(j,{count:g})})})}])},6742,a=>{"use strict";a.s(["f",0,function(a){let b=0|a;return()=>{let a=Math.imul((b=b+0x6d2b79f5|0)^b>>>15,1|b);return(((a=a+Math.imul(a^a>>>7,61|a)^a)^a>>>14)>>>0)/0x100000000}}])},87053,function(a){a.n(a.i(85454))}]);