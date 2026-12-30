// Fundo da Hero em WebGL: luz rosa, névoa bordô e poeira dourada. O bolo é o vídeo que fica por cima (bolo-vivo.js).
const V = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;
const F = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 uR,uPos; uniform float uEsc,uExpo,uFundo,uT;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec2 s=(gl_FragCoord.xy-.5*uR)/uR.y;
  // fundo: luz rosa forte atrás do bolo, névoa e penumbra bordô
  vec2 g=(s-uPos)/max(uEsc,.4); g.y-=.12; float nev=n(s*2.2+uT*.03)*.6+n(s*5.-uT*.04)*.4;
  float halo=exp(-dot(g,g)*2.1), feixe=exp(-pow(abs(g.x+g.y*.45)*2.1,2.))*smoothstep(-.7,.9,g.y);
  vec3 c=mix(vec3(.055,.006,.024),vec3(.30,.022,.125),exp(-dot(g,g)*.55)); c+=vec3(.86,.055,.36)*halo*(.62+.5*nev)*uFundo; c+=vec3(1.,.30,.55)*feixe*.20*nev*uFundo;
  c*=mix(.42,1.,smoothstep(-.5,.05,s.y)); // chão em penumbra
  c*=uExpo; vec2 vg=gl_FragCoord.xy/uR-.5; c*=1.-dot(vg,vg)*.75; c=c/(1.+max(c-.72,0.)*.55); c+=(h(gl_FragCoord.xy+uT)-.5)*.022; o=vec4(c,1.); }`;
const PV = `#version 300 es
in vec4 a; uniform vec2 uR; uniform float uT,uZ,uE; out float z; out float k;
void main(){ float prof=fract(a.z+uT*.012+uZ*.55); z=prof; k=a.w; float e=.35+prof*prof*2.6; vec2 p=(a.xy-vec2(0.,fract(a.w*7.+uT*.02*(1.+a.w))*.25))*e; p.x+=sin(uT*.25+a.w*40.)*.02; gl_Position=vec4(p,0.,1.); gl_PointSize=(1.2+pow(prof,3.)*24.*(.4+a.w))*uR.y/900.*uE; }`;
const PF = `#version 300 es
precision mediump float; in float z; in float k; out vec4 o; uniform float uA;
void main(){ float r=length(gl_PointCoord-.5)*2.; float b=mix(1.-smoothstep(.2,1.,r),(1.-smoothstep(.82,1.,r))*.35,smoothstep(.35,.8,z)); vec3 c=k<.45?vec3(1.,.93,.86):k<.75?vec3(1.,.74,.36):vec3(1.,.42,.66); o=vec4(c*b*uA*smoothstep(0.,.12,z)*(1.-smoothstep(.86,1.,z)),0.); }`;
export async function estudio(tela, S) {
  const gl = tela.getContext('webgl2', { alpha: false, failIfMajorPerformanceCaveat: !location.search.includes('gl'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__foto }); if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); return p; };
  const A = prog(V, F), B = prog(PV, PF), loc = (p) => new Proxy({}, { get: (c, k) => c[k] ??= gl.getUniformLocation(p, k) }), a = loc(A), b = loc(B);
  const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); let l = gl.getAttribLocation(A, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const QTD = 90, vb = gl.createVertexArray(), pts = new Float32Array(QTD * 4); let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647; for (let i = 0; i < QTD; i++) pts.set([rnd() * 2 - 1, rnd() * 2 - 1, rnd(), rnd()], i * 4);
  gl.bindVertexArray(vb); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW); l = gl.getAttribLocation(B, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0);
  let q = Math.min(devicePixelRatio, 1.6), lento = 0, ant = 0;
  const mede = () => { tela.width = Math.round(tela.clientWidth * q); tela.height = Math.round(tela.clientHeight * q); }; mede();
  function pinta(t) {
    // se o aparelho não acompanha, baixa a resolução em vez de travar
    if (ant && t - ant < 200) { lento = lento * 0.9 + (t - ant) * 0.1; if (lento > 25 && q > 0.7 && !window.__foto) { q *= 0.8; lento = 16; mede(); } } ant = t;
    const T = t / 1000, W = tela.width, H = tela.height; gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.useProgram(A); gl.bindVertexArray(va);
    gl.uniform2f(a.uR, W, H); gl.uniform2f(a.uPos, S.x, S.y);
    for (const [k, v] of [['uEsc', S.esc], ['uExpo', S.expo], ['uFundo', S.fundo], ['uT', T]]) gl.uniform1f(a[k], v);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(B); gl.bindVertexArray(vb); gl.uniform2f(b.uR, W, H); gl.uniform1f(b.uT, T); gl.uniform1f(b.uZ, S.voo); gl.uniform1f(b.uE, 1); gl.uniform1f(b.uA, S.po * S.expo); gl.drawArrays(gl.POINTS, 0, QTD);
  }
  return { pinta, mede };
}
