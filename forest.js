import { gust, drift } from "./wind.js";
// The camera faces +Z. Reconstruct rest positions along view rays from the
// texture coordinates and depth of each surface, then project from the dolly.
const vertex = `
attribute vec2 uv;
uniform vec2 size;
uniform vec4 rect;
uniform float layer, t;
uniform vec3 camera;
uniform vec2 flow;
varying float fold;
varying vec2 tex;
void main(){
 tex=uv; fold=0.;
 vec2 origin=size*vec2(.65,.52);
 float f=size.y*1.1;
 vec2 xy = rect.xy + uv*rect.zw;
 float z;
 float side=uv.x-.5;
 if(layer<.5){
   float forest=max(1.-smoothstep(.16,.4,uv.x),smoothstep(.88,1.,uv.x));
   float nearGround=smoothstep(.66,.98,uv.y);
   z=1./mix(.002,.09,max(forest,nearGround));
 }else if(layer<1.5){
   // Torso and head depth, with rotation about the spine and base of neck.
   float skull=1.-smoothstep(.16,.235,uv.y);
   float shoulders=1.-smoothstep(.3,.67,uv.y);
   float breath=sin(1.43*t+.22*sin(.75*t));
   float look=.085*sin(.59*t)+.037*sin(.93*t);
   float lean=.014*sin(.85*t);
   float radius=mix(.235,.105,skull);
   float depth=-radius*sqrt(max(0.,1.-pow(min(1.,abs(side)*mix(2.55,5.6,skull)),2.)));
   z=3.05+depth;
   vec3 p=vec3((xy-origin)*z/f,z);
   vec2 pivot=(rect.xy+vec2(.5,.19)*rect.zw-origin)*3.05/f;
   float turn=skull*look+.022*sin(.78*t)*shoulders;
   vec2 v=p.xz-vec2(pivot.x,3.05);
   p.xz+=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*v-v;
   // Free hair tips lift first. The nape and face stay attached to the skull.
   float tips=1.-smoothstep(.014,.112,uv.y);
   float flutter=sin(5.1*t-24.*side+16.*uv.y)+.42*sin(8.3*t-48.*side);
   p.x+=tips*flow.x*(.012+.005*flutter);
   p.y-=tips*flow.x*(.004+.003*flutter);
   // Anchor fabric at the neck, shoulder seams and waist. Pressure rolls
   // over the hood and travels down the sleeves as the fabric relaxes.
   float hood=smoothstep(.216,.287,uv.y)*(1.-smoothstep(.346,.44,uv.y))*(1.-smoothstep(.16,.29,abs(side)));
   float sleeve=smoothstep(.22,.34,abs(side))*smoothstep(.265,.42,uv.y);
   float loose=(.63*smoothstep(.31,.47,uv.y)+hood+sleeve)*(1.-smoothstep(.61,.78,uv.y));
   float roll=sin(3.65*t-14.*side-15.*uv.y)+.34*sin(5.8*t-29.*side+14.*uv.y);
   fold=flow.y*loose*roll;
   p.z-=.018*flow.y*loose+.013*fold;
   p.x+=.008*flow.y*loose+.003*fold;
   p.y-=.004*flow.y*hood+.003*fold;
   p.x+=lean*shoulders+skull*(pivot.y-p.y)*.024*sin(.91*t);
   p.y-=.008*breath*shoulders+.003*sin(.82*t)*skull;
   p.z-=.005*breath*shoulders;
   xy=origin+p.xy*f/p.z;
   z=p.z;
 }else{
   float branch=smoothstep(.12,1.,uv.x);
   z=(layer<2.5?1.92:1.45)+.36*uv.y+.29*branch;
   float gust=flow.x;
   float wind=gust*(sin(t*1.21+uv.y*5.)+.35*sin(t*2.13+uv.y*13.));
   xy.y+=rect.w*branch*.015*wind;
   xy.x+=abs(rect.z)*branch*.015*gust*(.6+.65*sin(t+uv.y*7.));
 }
 vec3 world=vec3((xy-origin)*z/f,z);
 vec3 view=world-camera;
 vec2 screen=origin+view.xy*f/view.z;
 gl_Position=vec4((screen/size*2.-1.)*vec2(1.,-1.)*view.z,0.,view.z);
}`;
const fragment = `
precision highp float;
uniform sampler2D pic, morning;
uniform float day,travel;
varying float fold;
uniform float layer,t;
varying vec2 tex;
float hash(vec2 p){
 vec3 q=fract(p.xyx*.1031);
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
void main(){
 vec4 color=texture2D(pic,tex);
 if(layer<.5){
   // Sunlight reaches the peaks before it fills the valley.
   float phase=day+day*(1.-day)*(.5-tex.y)*.58;
   vec3 dawn=texture2D(morning,tex).rgb;
   color.rgb=mix(color.rgb,dawn,phase);
   color.rgb+=4.*day*(1.-day)*vec3(.14,.066,.008)*exp(-abs(tex.y-.47)*5.);
   vec2 q=tex-vec2(.632,.493);
   float sun=exp(-length(q*vec2(8.,15.)));
   color.rgb+=sun*mix(vec3(.23,.12,.065),vec3(.07,.06,.04),day)*(.68+.32*sin(.78*t));
   float light=exp(-pow(abs((tex.x-.66-.18*sin(t*.28))*5.),2.));
   color.rgb+=mix(vec3(.07,.105,.19),vec3(.11,.095,.045),day)*light*smoothstep(.37,.52,tex.y)*(1.-smoothstep(.62,.84,tex.y));
   if(tex.y>.43&&tex.y<.88){
     vec2 p=tex*vec2(9.,43.)-vec2(travel,.29*sin(t*.6));
     float mist=.7*noise(p)+.3*noise(p*2.1-vec2(.11*t,0.));
     float band=exp(-pow(abs((tex.y-.68)*9.),2.))*smoothstep(.26,.44,tex.x)*(1.-smoothstep(.81,.97,tex.x));
     color.rgb=mix(color.rgb,mix(vec3(.74,.68,.9),vec3(1.,.98,.9),day),.51*band*mist*mist);
     float water=smoothstep(.53,.78,color.r)*smoothstep(.54,.58,tex.y)*(1.-smoothstep(.68,.71,tex.y))*(1.-smoothstep(.052,.085,abs(q.x)));
     color.rgb+=water*.17*sin(tex.y*960.+t*3.+noise(tex*110.)*5.);
   }
 }else if(layer<1.5){
   color.rgb*=1.+.082*fold;
   color.rgb+=day*(color.rgb*vec3(.45,.51,.48)+color.a*vec3(.055,.073,.078));
 }else { color.rgb*=mix(vec3(.37,.42,.55),vec3(.86,.97,.72),day); if(layer>3.5)color*=smoothstep(0.,2.,mod(t,12.)); }
 gl_FragColor=color;
}`;
function renderer(gl, images) {
  const program = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, code);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(sh));
    gl.attachShader(program, sh);
    gl.deleteShader(sh);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const u = Object.fromEntries(
    ["size", "rect", "layer", "t", "camera", "day", "flow", "travel"].map(
      (name) => [name, gl.getUniformLocation(program, name)],
    ),
  );
  const verts = [],
    indices = [],
    n = gl.canvas.clientWidth <= 850 ? 52 : 96;
  for (let y = 0; y <= n; y++)
    for (let x = 0; x <= n; x++) {
      const a = verts.length / 2,
        b = a + n + 1;
      verts.push(x / n, y / n);
      if (x < n && y < n) indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  function buffer(type, data) {
    gl.bindBuffer(type, gl.createBuffer());
    gl.bufferData(type, data, gl.STATIC_DRAW);
  }
  buffer(gl.ARRAY_BUFFER, new Float32Array(verts));
  buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices));
  const attr = gl.getAttribLocation(program, "uv");
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const textures = images.map((img) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const param of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, param, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    return tex;
  });
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, textures[3]);
  gl.uniform1i(gl.getUniformLocation(program, "morning"), 1);
  gl.activeTexture(gl.TEXTURE0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return (w, h, t, cam, planes, light) => {
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(u.size, w, h);
    gl.uniform1f(u.t, t);
    gl.uniform1f(u.day, light);
    gl.uniform1f(u.travel, drift(t) * 0.008);
    gl.uniform2f(u.flow, gust(t), gust(t - 0.28));
    gl.uniform3fv(u.camera, cam);
    planes.forEach((rect, i) => {
      gl.uniform4fv(u.rect, rect);
      gl.uniform1f(u.layer, i);
      gl.bindTexture(gl.TEXTURE_2D, textures[Math.min(2, i)]);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    });
  };
}
// Browsers with GPU acceleration disabled still get the multi-plane dolly.
function software(c, images) {
  return (w, h, t, cam, planes, light) => {
    planes.forEach(([x, y, width, height], i) => {
      const z = [75, 3, 2, 1.6, 1.4][i],
        zoom = z / (z - cam[2]);
      c.save();
      c.scale(c.canvas.width / w, c.canvas.height / h);
      c.translate(0.65 * w - (cam[0] * h) / z, 0.52 * h - (cam[1] * h) / z);
      c.scale(zoom, zoom);
      c.translate(x - 0.65 * w, y - 0.52 * h);
      if (i === 1) c.translate(3 * Math.sin(0.8 * t), -2 * Math.sin(t * 1.43));
      if (i === 4) c.globalAlpha = Math.min(1, (t % 12) / 2);
      if (i > 1) c.rotate(0.018 * gust(t) * Math.sin(t + i));
      if (width < 0) c.scale(-1, 1);
      c.drawImage(images[Math.min(2, i)], 0, 0, Math.abs(width), height);
      if (i === 0 && light > 0) {
        c.globalAlpha = light;
        c.drawImage(images[3], 0, 0, width, height);
        c.globalAlpha = 0.11 * 4 * light * (1 - light);
        c.fillStyle = "#ffc576";
        c.fillRect(0, 0, width, height);
      }
      c.restore();
    });
  };
}
export function createForest(canvas) {
  const images = ["dusk", "figure", "pine", "daybreak"].map((name) => {
    const img = new Image();
    img.src = new URL("./" + name + ".webp", document.baseURI).href;
    return img;
  });
  let render, w, h, gl;
  function init() {
    gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
    });
    render = gl
      ? renderer(gl, images)
      : software(canvas.getContext("2d"), images);
  }
  const ready = Promise.all(images.map((im) => im.decode())).then(init);
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    const compact = w <= 850;
    const ratio = Math.min(devicePixelRatio, compact ? 1.15 : 1.6, (compact ? 1040 : 1760) / Math.max(w,1), (compact ? 1080 : 1440) / Math.max(h,1));
    const width = Math.max(1, Math.round(w * ratio)), height = Math.max(1, Math.round(h * ratio));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
  }
  function draw(t, light) {
    if (!render || !w || !h) return;
    const phone = w <= 600;
    const H = Math.max(h * (phone ? 1.33 : 1.09), w * 0.619),
      W = (H * 1672) / 941;
    const actorH = phone
      ? h * 0.52
      : Math.max(h * 0.69, Math.min(h * 0.91, w * 0.82));
    const center = w * (phone ? 0.69 : 0.75);
    const sunset = Math.min(w * (phone ? 0.45 : 0.603), center - actorH * 0.21);
    const x = Math.max(
      w - W + 0.024 * w,
      Math.min(-0.02 * w, sunset - W * 0.632),
    );
    const y = (phone ? 0.63 : 0.48) * h - H * 0.493;
    const cam = [
      Math.min(1, w / h) *
        (0.116 * Math.sin(t * 0.37) + 0.029 * Math.sin(t * 0.72)),
      0.018 * Math.sin(t * 0.53),
      0.204 * Math.sin(0.32 * t),
    ];
    const edge = Math.min(w * 0.47, h * 0.66);
    // Pass successive pines along the left of the forest path.
    const distance = 1 - (t % 12) / 12;
    const spread = edge / (0.55 + distance);
    const nearX = w * 0.24 - (edge * 0.55) / (distance + 0.15);
    render(
      w,
      h,
      t,
      cam,
      [
        [x, y, W, H],
        [
          center - actorH / 3,
          h * (phone ? 0.624 : w < 851 ? 0.43 : 0.315),
          (actorH * 2) / 3,
          actorH,
        ],
        [-edge * 0.12, -h * 0.16, edge, h * 1.5],
        [w + edge * 0.224, -h * 0.22, -edge * 0.71, h * 1.38],
        [nearX, -h * 0.35, spread, h * 2.1],
      ],
      light,
    );
  }
  return { ready, draw, resize, restore: init };
}
