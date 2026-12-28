import { conditions } from './vision-content.js';

export const effectNumber = (id) => conditions.findIndex((c) => c.id === id);
export const clamp = (x, min = 0, max = 1) => Math.min(max, Math.max(min, x));

export function framing(width, height, source, state) {
  const ratio =
    width / height / ((source.videoWidth || source.width) / (source.videoHeight || source.height));
  const w = Math.min(1, ratio) / state.zoom;
  const h = Math.min(1, 1 / ratio) / state.zoom;
  const camera = state.scene === 'camera';
  return [
    clamp(camera ? 0.5 : 0.596 + state.panX, w / 2, 1 - w / 2) - w / 2,
    clamp(camera ? 0.5 : 0.335 + state.panY, h / 2, 1 - h / 2) - h / 2,
    w,
    h,
  ];
}

// Reuse the same small transparent textures in the shader and Canvas fallback.
export function makeOverlays() {
  const overlays = {};
  function sheet(id) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 768;
    overlays[id] = canvas;
    const ctx = canvas.getContext('2d');
    ctx.scale(7.68, 7.68);
    return ctx;
  }
  const dots = sheet('floaters');
  dots.lineCap = 'round';
  for (const [x, y, a, s] of [
    [31, 42, -0.6, 1],
    [55, 52, 1, 1.3],
    [65, 29, 2, 0.8],
    [50, 66, 2, 0.55],
    [75, 49, -2, 1.2],
    [42, 22, 1, 0.6],
    [20, 59, 1, 0.9],
  ]) {
    dots.save();
    dots.translate(x, y);
    dots.rotate(a);
    dots.scale(s, s);
    const thread = new Path2D('M-3 -4 Q-4 -1 -1 -2 C3 -3 1 1 0 0 Q-1 -2 1 -1 Q4 1 3 4');
    for (const thickness of [1.35, 0.86, 0.54, 0.32]) {
      dots.strokeStyle = 'rgba(20,18,28,.125)';
      dots.lineWidth = thickness;
      dots.stroke(thread);
    }
    dots.strokeStyle = 'rgba(245,238,230,.32)';
    dots.lineWidth = 0.16;
    dots.stroke(thread);
    for (const [dx, dy, r] of [
      [4, -6, 1.6],
      [6, -8, 0.6],
      [9, 4, 0.93],
      [-7, -1, 1],
    ]) {
      const shade = dots.createRadialGradient(dx, dy, 0, dx, dy, r);
      shade.addColorStop(0, 'rgba(40,26,34,.16)');
      shade.addColorStop(0.42, 'rgba(18,16,24,.47)');
      shade.addColorStop(1, 'rgba(53,45,56,0)');
      dots.fillStyle = shade;
      dots.fillRect(dx - r, dy - r, r * 2, r * 2);
    }
    dots.restore();
  }
  const forms = sheet('visions');
  // One non-threatening example of a formed visual experience.
  for (const [x, y, r, a] of [
    [31, 44, 7, -0.4],
    [44, 34, 4, 0.5],
    [64, 59, 5, 0.7],
    [72, 38, 3, -0.6],
  ]) {
    forms.save();
    forms.translate(x, y);
    forms.rotate(a);
    forms.scale(r, r);
    for (const dir of [-1, 1]) {
      forms.scale(dir, 1);
      const wing = forms.createRadialGradient(0, 0, 0.1, 0, 0, 1.5);
      wing.addColorStop(0, '#1a1539');
      wing.addColorStop(0.32, '#563bb4');
      wing.addColorStop(0.66, '#52ddeb');
      wing.addColorStop(0.85, '#27214d');
      forms.fillStyle = wing;
      forms.fill(
        new Path2D('M0 0 C.1 -.6 1.45 -1.5 1.07 -.56 Q1 -.06 .61 .04 C1 .72 .25 1 0 .11Z'),
      );
      forms.fillStyle = '#ffedcd';
      for (let i = 0; i < 4; i++) {
        forms.beginPath();
        forms.arc(0.78 + i * 0.06, -0.2 - i * 0.14, 0.035, 0, Math.PI * 2);
        forms.fill();
      }
    }
    forms.restore();
  }
  const card = sheet('card');
  card.translate(50, 50);
  card.rotate(-0.07);
  card.translate(-50, -50);
  card.shadowColor = 'rgba(0,0,0,.24)';
  card.shadowBlur = 20;
  card.fillStyle = '#fffef6';
  card.fillRect(6, 23, 88, 54);
  card.shadowBlur = 0;
  card.fillStyle = '#00646e';
  card.fillRect(6, 23, 88, 13);
  card.fillStyle = 'white';
  card.font = 'bold 5px sans-serif';
  card.fillText('Dagens menu', 12, 31.7);
  card.fillStyle = '#1c2934';
  card.font = '4px sans-serif';
  for (const [i, line] of [
    '08.00     Havregrød med æble',
    '12.00     Rugbrød med æg',
    '18.00     Fisk med kartofler',
  ].entries())
    card.fillText(line, 12, 47 + i * 11);
  return overlays;
}

export const vertex = `#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`;

// Coordinates in uv are top-left based. Retinal effects use the shorter screen
// dimension, so a circular scotoma stays circular on a portrait phone.
export const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 result;
uniform sampler2D scene, overlay, label;
uniform vec4 crop, rotation, lens;
uniform vec2 size, focus, drift;
uniform mat3 colour;
uniform int effect, variant;
uniform float strength, split, time, scale, labelFade, detail;
uniform bool panorama, xr;
${conditions.map(({ id }) => 'const int ' + id.toUpperCase() + ' = ' + effectNumber(id) + ';').join('\n')}

vec2 ray(vec2 p) {return ((p*vec2(2.,-2.)+vec2(-1.,1.))+lens.zw)/lens.xy;}

vec2 project(vec2 p){
 if (!panorama) return crop.xy+p*crop.zw;
 vec3 d=normalize(vec3(ray(p),-1.));
 d+=2.*cross(rotation.xyz,cross(rotation.xyz,d)+rotation.w*d);
 return vec2(0.5+atan(d.x,-d.z)*0.15915494,0.5-asin(clamp(d.y,-1.,1.))*0.31830989);
}

vec3 readScene(vec2 p,float radius){
 vec2 at=project(p);
 // Four bilinear taps in the mip pyramid approximate scattered light.
 float lod=max(detail,log2(max(1.,radius*scale)));
 if(radius<1.) return textureLod(scene,at,detail).rgb;
 vec2 r=vec2(radius*.49*scale)/vec2(textureSize(scene,0));
 return .25*(textureLod(scene,at+r,lod).rgb+textureLod(scene,at-r,lod).rgb+
       textureLod(scene,at+vec2(r.x,-r.y),lod).rgb+textureLod(scene,at+vec2(-r.x,r.y),lod).rgb);
}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 changeColour(vec3 c){
 vec3 lin=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));
 lin=clamp(lin*colour,0.,1.);
 return mix(lin*12.92,1.055*pow(lin,vec3(1./2.4))-.055,step(.0031308,lin));
}
float spot(vec2 d,vec2 origin,float r){
 return 1.-smoothstep(.26*r,r,length(d-origin));
}
vec3 simulate(){
 vec2 ratio=size/min(size.x,size.y);
 vec2 d=xr ? ray(uv)*vec2(.5,-.5) : (uv-focus)*ratio;
 float s=uv.x<split ? 0. : strength;
 float r=length(d);
 vec3 c=readScene(uv,0.);
 if(effect==MYOPIA || effect==HYPEROPIA){
    vec2 pos=(xr?d:(uv-vec2(.5,.43))*ratio)/.79+.5;
    vec4 card=textureLod(overlay,pos,effect==HYPEROPIA ? log2(1.+23.*s) : 0.);
    if(effect==MYOPIA)c=readScene(uv,s*12.);
    return mix(c,card.rgb,card.a);
 }
 if(s==0. || effect==NORMAL)return c;
 if(effect==CATARACT){
    vec3 veil=readScene(uv,38.);
    vec3 fog=readScene(uv,10.*s);
    fog=mix(fog,vec3(luma(fog)),s*.44);
    float glare=smoothstep(.57,1.,luma(veil));
    return mix(fog*vec3(1.,1.-.03*s,1.-.13*s),vec3(1.,.98,.91),s*(.33+.46*glare));
 }
 if(effect==GLAUCOMA){
    vec2 q=xr?d:(uv-focus);
    float arc=length((q+vec2(.06,.018))*vec2(.84,1.15));
    float upper=(1.-smoothstep(.018,.04+.18*s,abs(arc-.345)))*(1.-smoothstep(-.09,.075,q.y));
    float lower=spot(q,vec2(.36,.20),.16+.26*s);
    float loss=max(max(upper,lower),smoothstep(.61-.32*s,.80-.29*s,length(q)))*s;
    vec3 fog=readScene(uv,36.*loss);
    return mix(c,mix(fog,vec3(.24,.23,.22),loss*.83),min(1.,loss*1.6));
 }
 if(effect==AMD){
    float zone=1.-smoothstep(.04,.13+s*.29,r);
    vec2 bend=vec2(sin(d.y*42.+d.x*13.),sin(d.x*37.-d.y*12.));
    float loss=spot(d+.015*bend,vec2(-.008,.01),.05+.22*s)*s;
    vec3 fog=readScene(uv+bend*.045*zone*s/ratio,zone*s*20.);
    return mix(fog,vec3(.15,.14,.13),loss);
 }
 if(effect==TUNNEL) {
    float edge=mix(.89,.065,s);
    float mask=smoothstep(edge*.72,edge+.12*(1.-s)+.022,r);
    return mix(c,vec3(.025,.026,.032),mask*smoothstep(0.,.42,s));
 }
 if(effect==STROKE){
    float side=(variant==0?-1.:1.)*d.x;
    return mix(c,vec3(.18,.176,.173),smoothstep(-.035,.035,side));
 }
 if(effect==DOUBLE){
    vec2 dir=variant==0 ? vec2(1.,0.) : (variant==1 ? vec2(0.,1.) : vec2(.8,.6));
    return mix(c,readScene(uv-.093*s*dir/ratio,0.),.49);
 }
 if(effect==COLOUR)return changeColour(c);
 if(effect==RETINA){
    vec2 q=d+.012*vec2(sin(d.y*71.)+cos(d.x*30.),sin(d.x*52.));
    float patches=spot(q,vec2(-.26,-.1),.18)+spot(q,vec2(-.06,.08),.09)+spot(q,vec2(.18,-.21),.13)
      +spot(q,vec2(.29,.1),.15)+spot(q,vec2(.16,.18),.06)+spot(q,vec2(-.55,.12),.13)
      +spot(q,vec2(.48,-.17),.09)+spot(q,vec2(-.09,-.19),.04);
    vec3 fog=readScene(uv,(2.6+patches*22.)*s);
    return mix(fog,vec3(.105,.061,.048),min(.96,patches*s*1.44));
 }
 if(effect==AURA){
    vec2 q=d+vec2(.075,.025);
    float angle=atan(q.y,q.x);
    float edge=.26+.12*sin(time*.23)+.045*cos(3.*angle);
    float zig=abs(fract(angle*4.)-.5)*.084;
    float band=(length(q)-edge-zig);
    float arc=1.-smoothstep(1.7,2.25,abs(angle));
    float mask=arc*(1.-smoothstep(.01,.048,abs(band)));
    vec3 haze=readScene(uv,12.*s*arc*spot(q,vec2(0.),edge+.05));
    vec3 prism=.72+.25*cos(band*160.+vec3(0.,2.,4.));
    return mix(haze,prism,mask*s);
 }
 if(effect==FLOATERS || effect==VISIONS){
    vec2 shift=effect==FLOATERS?drift:vec2(.025*sin(time*.59),.038*cos(time*.48));
    vec2 pos=d/1.53+.5-shift;
    vec4 sprite=textureLod(overlay,pos,effect==FLOATERS?.68:0.);
    return mix(c,sprite.rgb,sprite.a*min(1.,s*1.37));
 }
 return c;
}
void main(){
  vec3 colourOut=simulate();
  if (xr && labelFade>0.) {
    vec2 pos=(ray(uv)+vec2(0.,.39))*vec2(1.34,-8.)+.5;
    if(all(lessThan(abs(pos-.5),vec2(.5)))) {
      vec4 badge=textureLod(label,pos,0.);
      colourOut=mix(colourOut,badge.rgb,labelFade*badge.a);
    }
  }
  result=vec4(colourOut,1.);
}`;
