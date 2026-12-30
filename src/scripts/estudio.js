// Estúdio virtual em WebGL: a foto real do bolo, com profundidade, luz, foco e câmera calculados por pixel.
const V = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;
const F = `#version 300 es
precision highp float; out vec4 o;
uniform sampler2D uB,uM; uniform vec2 uR,uPos,uCam,uFoco; uniform vec3 uLuz; uniform float uEsc,uMergulho,uNitido,uDesfoque,uExpo,uFundo,uT,uVarre;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
vec4 cor(vec2 uv,float r){ // foco: disco dourado de amostras, raio pela distância ao plano nítido
  if(r<.0012) return textureLod(uB,uv,0.); vec4 s=vec4(0); float l=log2(max(1.,r*1024./3.));
  for(int i=0;i<14;i++){ float a=float(i)*2.39996,d=sqrt((float(i)+.5)/14.); vec4 c=textureLod(uB,uv+vec2(cos(a),sin(a))*d*r,l); s+=vec4(c.rgb*c.a,c.a); }
  s/=14.; return vec4(s.rgb/max(s.a,.001),s.a); }
void main(){
  vec2 s=(gl_FragCoord.xy-.5*uR)/uR.y, q=(s-uPos)/uEsc; vec2 uv=vec2(q.x+.5,.5-q.y);
  // fundo: luz rosa forte atrás do bolo, névoa e penumbra bordô
  vec2 g=(s-uPos)/max(uEsc,.4); g.y-=.12; float nev=n(s*2.2+uT*.03)*.6+n(s*5.-uT*.04)*.4;
  float halo=exp(-dot(g,g)*2.1), feixe=exp(-pow(abs(g.x+g.y*.45)*2.1,2.))*smoothstep(-.7,.9,g.y);
  vec3 c=mix(vec3(.055,.006,.024),vec3(.30,.022,.125),exp(-dot(g,g)*.55)); c+=vec3(.86,.055,.36)*halo*(.62+.5*nev)*uFundo; c+=vec3(1.,.30,.55)*feixe*.20*nev*uFundo;
  // balcão espelhado
  float base=-.455, piso=smoothstep(base+.05,base-.03,q.y-.028);
  if(piso>0.){ float t=clamp((base-q.y)*1.3,0.,1.); vec3 m=mix(vec3(.20,.014,.085),vec3(.035,.004,.016),t)+vec3(.75,.06,.33)*exp(-q.x*q.x*2.6)*exp(-t*4.5)*.55*uFundo;
    vec2 ru=vec2(uv.x+(n(vec2(uv.x*30.,uv.y*90.))-.5)*.012,2.*.955-uv.y); vec4 r=cor(ru,.012+t*.05); m=mix(m,r.rgb*vec3(.75,.35,.45),r.a*.62*exp(-t*3.2)*step(0.,ru.y)); m*=1.-.75*exp(-pow(abs(q.x)*2.3,4.))*exp(-pow((q.y+.475)*17.,2.)); c=mix(c,m,piso); }
  // paralaxe por profundidade: perto anda mais que longe
  vec2 u=uv; for(int i=0;i<6;i++){ float d=texture(uM,clamp(u,.02,.98)).b-.55; u=uv+uCam*d-(uv-uFoco)*uMergulho*d; }
  vec4 m=texture(uM,clamp(u,.01,.99)); float d=m.b; vec4 a=cor(u,abs(d-uNitido)*uDesfoque); a.a*=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);
  vec3 N=normalize(vec3(m.rg*2.-1.+vec2(-.004),.62)), P=vec3(q,d*.35), L=normalize(uLuz-P), E=normalize(vec3(-q*.5,1.4)), H=normalize(L+E);
  float dif=pow(max(dot(N,L)*.72+.28,0.),1.5), nh=max(dot(N,H),0.);
  vec3 alb=pow(a.rgb,vec3(1.22))*1.55; float ouro=smoothstep(.16,.42,a.r-a.b)*smoothstep(.34,.6,a.r);
  float varre=exp(-pow((q.x*.9+q.y*.45-uVarre)*5.5,2.));
  vec3 b=alb*(vec3(.40,.30,.33)+vec3(1.12,.96,.86)*dif); b+=vec3(1.,.66,.5)*pow(nh,40.)*.09*(.3+a.r*2.);
  b+=ouro*vec3(1.,.70,.30)*(pow(nh,14.)*.35+varre*1.1); b+=varre*(1.-ouro)*vec3(1.,.62,.5)*.13*(.4+pow(nh,6.));
  // contraluz rosa na silhueta
  float bo=textureLod(uB,u,5.2).a, bf=textureLod(uB,u,3.4).a, rim=(1.-smoothstep(.45,.98,bo))*.9+(1.-smoothstep(.4,.95,bf))*.9; b+=vec3(1.,.16,.50)*rim*.42*(.25+.75*smoothstep(-.35,.35,q.y+abs(q.x)*.4))*uFundo*(.45+.55*smoothstep(-.1,.8,N.y+abs(N.x)));
  b*=mix(.55,1.,smoothstep(-.5,-.28,q.y)); c=mix(c,b,a.a);
  c*=uExpo; vec2 vg=gl_FragCoord.xy/uR-.5; c*=1.-dot(vg,vg)*.75; c=c/(1.+max(c-.72,0.)*.55); c+=(h(gl_FragCoord.xy+uT)-.5)*.022; o=vec4(c,1.); }`;
const PV = `#version 300 es
in vec4 a; uniform vec2 uR; uniform float uT,uZ,uE; out float z; out float k;
void main(){ float prof=fract(a.z+uT*.012+uZ*.55); z=prof; k=a.w; float e=.35+prof*prof*2.6; vec2 p=(a.xy-vec2(0.,fract(a.w*7.+uT*.02*(1.+a.w))*.25))*e; p.x+=sin(uT*.25+a.w*40.)*.02; gl_Position=vec4(p,0.,1.); gl_PointSize=(1.2+pow(prof,3.)*24.*(.4+a.w))*uR.y/900.*uE; }`;
const PF = `#version 300 es
precision mediump float; in float z; in float k; out vec4 o; uniform float uA;
void main(){ float r=length(gl_PointCoord-.5)*2.; float b=mix(1.-smoothstep(.2,1.,r),(1.-smoothstep(.82,1.,r))*.35,smoothstep(.35,.8,z)); vec3 c=k<.45?vec3(1.,.93,.86):k<.75?vec3(1.,.74,.36):vec3(1.,.42,.66); o=vec4(c*b*uA*smoothstep(0.,.12,z)*(1.-smoothstep(.86,1.,z)),0.); }`;
const abre = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src; });
export async function estudio(tela, S) {
  const gl = tela.getContext('webgl2', { alpha: false, failIfMajorPerformanceCaveat: !location.search.includes('gl'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__foto }); if (!gl) return null;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.linkProgram(p); return p; };
  const A = prog(V, F), B = prog(PV, PF), loc = (p) => new Proxy({}, { get: (c, k) => c[k] ??= gl.getUniformLocation(p, k) }), a = loc(A), b = loc(B);
  const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); let l = gl.getAttribLocation(A, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const QTD = 90, vb = gl.createVertexArray(), pts = new Float32Array(QTD * 4); let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647; for (let i = 0; i < QTD; i++) pts.set([rnd() * 2 - 1, rnd() * 2 - 1, rnd(), rnd()], i * 4);
  gl.bindVertexArray(vb); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW); l = gl.getAttribLocation(B, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0);
  const [bolo, mapa] = await Promise.all([abre(tela.dataset.bolo), abre(tela.dataset.mapa)]);
  [bolo, mapa].forEach((im, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); });
  let q = Math.min(devicePixelRatio, 1.6), lento = 0, ant = 0;
  const mede = () => { tela.width = Math.round(tela.clientWidth * q); tela.height = Math.round(tela.clientHeight * q); }; mede();
  function pinta(t) {
    // se o aparelho não acompanha, baixa a resolução em vez de travar
    if (ant && t - ant < 200) { lento = lento * 0.9 + (t - ant) * 0.1; if (lento > 25 && q > 0.7 && !window.__foto) { q *= 0.8; lento = 16; mede(); } } ant = t;
    const T = t / 1000, W = tela.width, H = tela.height; gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.useProgram(A); gl.bindVertexArray(va);
    gl.uniform1i(a.uB, 0); gl.uniform1i(a.uM, 1); gl.uniform2f(a.uR, W, H); gl.uniform2f(a.uPos, S.x, S.y); gl.uniform2f(a.uCam, S.camX + S.ponX, S.camY + S.ponY); gl.uniform2f(a.uFoco, S.fx, S.fy); gl.uniform3f(a.uLuz, S.lx, S.ly, S.lz);
    for (const [k, v] of [['uEsc', S.esc], ['uMergulho', S.mergulho], ['uNitido', S.nitido], ['uDesfoque', S.desfoque], ['uExpo', S.expo], ['uFundo', S.fundo], ['uT', T], ['uVarre', S.varre]]) gl.uniform1f(a[k], v);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(B); gl.bindVertexArray(vb); gl.uniform2f(b.uR, W, H); gl.uniform1f(b.uT, T); gl.uniform1f(b.uZ, S.voo); gl.uniform1f(b.uE, 1); gl.uniform1f(b.uA, S.po * S.expo); gl.drawArrays(gl.POINTS, 0, QTD);
  }
  return { pinta, mede };
}
