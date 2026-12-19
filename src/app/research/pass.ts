import type { CampusCamera } from "./campus-camera";
import { link, sharpen, shadowMap, type Surface } from "./program";

const sunlight = `
uniform bool fromSun;
vec3 castShadow(vec3 p) {
  return vec3((p.xy-p.z*vec2(2.,-1.36)-vec2(2100.,120.))/5140.+.5,.91-p.z/1000.);
}
`;

const vertex = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D heightMap;
uniform sampler2D terrain;
uniform mat3 basis;
uniform vec3 eye;
uniform vec2 lens;
uniform float focal;
uniform bool reflection;
uniform bool foliage;
${sunlight}
out vec2 coord;
out vec3 view;
out vec3 world;
flat out vec4 leaf;

vec2 forestUV(vec2 p) {
  return .5+(p-vec2(2000.,160.))*vec2(1.,-1.)/4540.;
}
float ground(vec2 p) {
  vec2 uv=.5+(p-vec2(2000.,160.))*vec2(1.,-1.)/6144.;
  float height=textureLod(heightMap,uv,0.).r*510.-98.;
  height *= smoothstep(360.,1180.,p.x);
  float shore=p.x+57.*sin(p.y*.006)+22.*sin(p.y*.017)+8.*sin(p.y*.049);
  return mix(height,-34.,smoothstep(3750.,4670.,shore));
}
vec3 hash(float id) {
  uvec3 bits=uvec3(uint(id))*uvec3(1597334677u,3812015801u,2798796415u);
  bits=(bits^(bits>>16u))*uvec3(2246822519u,3266489917u,668265263u);
  return vec3(bits^(bits>>13u))/4294967295.;
}
void main() {
  leaf=vec4(0.);
  gl_PointSize=1.;
  if(foliage) {
    gl_Position=vec4(0.,0.,2.,1.);
    float id=float(gl_VertexID);
    vec3 key=hash(id+1.);
    vec2 cell=vec2(gl_VertexID%512,gl_VertexID/512);
    vec2 p=vec2(520.,-1880.)+(cell+key.xy)*vec2(8.,8.);
    if(!fromSun&&(p.x>eye.x+80.||abs(p.y-eye.y)>1.78*(eye.x-p.x)+180.))return;
    vec3 sampleColor=textureLod(terrain,forestUV(p),1.5).rgb;
    float forest=(sampleColor.g-sampleColor.r)*1.8+sampleColor.g-sampleColor.b;
    float density=smoothstep(.013,.108,forest)*(1.-smoothstep(.23,.49,sampleColor.r));
    if(density<key.z||sampleColor.b>.37)return;
    float h=ground(p);
    if(h<3.)return;
    vec3 tree=hash(id+219805.);
    vec3 branch=hash(id+float(gl_InstanceID)*118181.+91312.);
    float radius=(2.27+4.37*tree.x)*(.64+.36*density);
    float a=branch.x*6.283185;
    vec2 lateral=vec2(cos(a),sin(a))*radius*.74;
    float top=h+radius*(1.18+1.11*tree.y);
    float diameter=radius*(1.13+branch.y*.60);
    if(gl_InstanceID==0) {
      lateral=vec2(0.);
      diameter=radius*1.81;
    } else top-=radius*(.21+.69*branch.z);
    world=vec3(p+lateral,top);
    leaf=vec4(tree.z,branch.y,float(gl_InstanceID),diameter);
    gl_PointSize=clamp(diameter*focal/max(1.,dot(world-eye,basis[2])),1.,176.);
  } else {
    vec2 site=vec2(float(gl_InstanceID+gl_VertexID%2),float(gl_VertexID/2));
    vec2 p=vec2(380.,-2912.)+site*vec2(9.,12.);
    float outside=max(0.,abs(p.y-160.)-2020.);
    p.y+=sign(p.y-160.)*outside*outside*.005;
    world=vec3(p,ground(p));
  }
  if(fromSun) {
    gl_Position=vec4(castShadow(world)*2.-1.,1.);
    gl_PointSize=max(1.,leaf.w*.79);
    return;
  }
  coord=forestUV(world.xy);
  view=world-eye;
  if(reflection)view.z-=2.*world.z;
  vec3 v=view*basis;
  gl_Position=vec4(v.xy*lens,v.z-4.,v.z);
}`;

const fragment = `#version 300 es
precision highp float;
uniform sampler2D terrain;
uniform sampler2D waves;
uniform highp sampler2DArray materials;
uniform mat3 basis;
uniform bool reflection;
uniform bool foliage;
${sunlight}
in vec2 coord;
in vec3 view;
in vec3 world;
flat in vec4 leaf;
uniform highp sampler2DShadow sunlightMap;
out vec4 color;

float field(vec2 p) {
  return texture(waves,p).b-.5;
}
float lightAt(vec3 p) {
  vec3 q=castShadow(p);
  q.z-=.00158;
  if(max(abs(q.x-.5),abs(q.y-.5))>.493)return 1.;
  return .5*(texture(sunlightMap,q+vec3(.000211,.000099,0.))
             +texture(sunlightMap,q-vec3(.000211,.000099,0.)));
}
void main(){
  if(world.z<0.)discard;
  if(fromSun){
    vec2 q=gl_PointCoord-.5;
    if(foliage&&dot(q,q)>.145)discard;
    return;
  }
  float dist=length(view);
  vec3 sun=vec3(.78,-.53,.39);
  vec3 light=vec3(1.,.81,.57);
  vec3 sky=vec3(.46,.585,.744);
  vec3 rgb;
  if(foliage){
    vec2 q=gl_PointCoord;
    vec2 cell=floor(fract(leaf.xy*27.)*2.);
    vec4 crown=texture(materials,vec3((cell+q)*.5,2.),-1.4);
    if(crown.a<.47)discard;
    vec3 branch=crown.rgb/crown.a;
    vec2 slope=(branch.xy-.5)*vec2(1.91,-1.91);
    vec3 facing=vec3(slope,-sqrt(max(.064,1.-dot(slope,slope))));
    vec2 offset=(q-.5)*vec2(1.,-1.);
    float rise=sqrt(max(0.,.18-dot(offset,offset)));
    vec3 position=world+basis*vec3(offset,-rise*.85)*leaf.w;
    vec3 n=normalize(basis*(facing+vec3(offset*1.66,.15-rise))+vec3(0.,0.,.27));
    vec3 base=mix(vec3(.061,.132,.097),vec3(.224,.295,.134),leaf.x);
    float direct=max(0.,dot(n,sun))*lightAt(position);
    float ambient=.62+.43*n.z;
    float shade=.48+.88*branch.z;
    if(leaf.z>0.)shade*=.71+.27*leaf.y;
    rgb=base*(sky*ambient+light*direct*1.27)*shade;
    rgb+=light*.12*pow(direct,4.)*branch.z;
  }else{
    vec3 n=normalize(cross(dFdx(world),dFdy(world)));
    if(n.z<0.)n=-n;
    vec3 land=texture(terrain,coord,-.34).rgb;
    vec2 p=world.xy;
    float rough=field(p*.0037)+.56*field(p*.0119)+.31*field(p*.029);
    float blotch=field(p*.00091);
    float green=smoothstep(-.021,.126,land.g-land.r+.47*(land.g-land.b));
    float shrub=smoothstep(.11,.43,rough+blotch*.7)*green;
    float direct=clamp(dot(n,sun)+rough*.18,0.,1.)*lightAt(world);
    vec3 base=land*vec3(.94,.944,.913);
    base=mix(base,base*vec3(.74,.83,.74),green);
    float shade=1.-.29*green-.19*shrub;
    float detail=texture(waves,p*.005).g-.5;
    base*=1.+.21*blotch+.32*rough+.32*detail;
    rgb=base*(sky+light*(.09+.85*direct))*shade;
    rgb*=mix(.63,1.,smoothstep(0.,9.,world.z));
  }
  vec3 air=mix(vec3(.588,.688,.789),vec3(.986,.831,.664),smoothstep(-.54,.72,normalize(view).y)*.64);
  float haze=1.-exp(-dist*(.000193+.000185*exp(-world.z*.007)));
  float weight=smoothstep(520.,820.,world.x);
  weight*=smoothstep(129.,195.,distance(world.xy,vec2(623.,-118.)));
  if(weight<.01)discard;
  if(reflection)rgb*=.80;
  color=vec4(mix(rgb,air,haze),weight);
}`;

export function createPass(
  gl: WebGL2RenderingContext,
  forest: Surface,
  elevation: Surface,
) {
  const program = link(gl, vertex, fragment);
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const basis = uniform("basis"),
    eye = uniform("eye"),
    lens = uniform("lens");
  const focal = uniform("focal"),
    reflection = uniform("reflection"),
    foliage = uniform("foliage");
  gl.uniform1i(uniform("materials"), 7);
  gl.uniform1i(uniform("waves"), 0);
  gl.uniform1i(uniform("sunlightMap"), 6);
  const maps = [forest, elevation].map((image, i) => {
    const map = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + 9 + i);
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    if (i === 0) sharpen(gl, gl.TEXTURE_2D);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(uniform(i === 0 ? "terrain" : "heightMap"), 9 + i);
    return map;
  });
  function landscape(mirror: boolean) {
    gl.uniform1i(foliage, 0);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 1026, 492);
    if (!mirror) {
      gl.uniform1i(foliage, 1);
      gl.drawArraysInstanced(gl.POINTS, 0, 512 * 512, 4);
    }
  }
  gl.uniform1i(uniform("fromSun"), 1);
  const shadow = shadowMap(
    gl,
    6,
    gl.drawingBufferWidth < 1800 ? 2048 : 3072,
    () => landscape(false),
  );
  gl.uniform1i(uniform("fromSun"), 0);
  return {
    draw(v: CampusCamera, mirror = false) {
      const ca = Math.cos(v.azimuth),
        sa = Math.sin(v.azimuth),
        c = Math.cos(v.pitch),
        s = Math.sin(v.pitch),
        cb = Math.cos(v.bank),
        sb = Math.sin(v.bank);
      gl.useProgram(program);
      gl.uniform3f(
        eye,
        v.focusX - v.range * sa,
        v.focusY - v.range * ca,
        v.height,
      );
      gl.uniformMatrix3fv(basis, false, [
        ca * cb + sa * s * sb,
        -sa * cb + ca * s * sb,
        c * sb,
        sa * s * cb - ca * sb,
        ca * s * cb + sa * sb,
        c * cb,
        sa * c,
        ca * c,
        -s,
      ]);
      gl.uniform2f(
        lens,
        (2 * gl.drawingBufferHeight) / (gl.drawingBufferWidth * v.lens),
        2 / v.lens,
      );
      gl.uniform1f(focal, gl.drawingBufferHeight / v.lens);
      gl.uniform1i(reflection, mirror ? 1 : 0);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      landscape(mirror);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
    },
    dispose() {
      gl.deleteTexture(shadow);
      maps.forEach((m) => gl.deleteTexture(m));
      gl.deleteProgram(program);
    },
  };
}
