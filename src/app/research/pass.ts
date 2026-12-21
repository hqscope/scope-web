import type { CampusCamera } from "./campus-camera";
import { sunlight, valleyAir } from "./daylight";
import { linkInBackground, sharpen, shadowMap, type Surface } from "./program";

const shadows = `
${sunlight}
uniform bool fromSun;
vec3 castShadow(vec3 p) {
  return lightSpace(p-vec3(2410.,143.,221.))/vec3(5570.,1180.,8130.)+.5;
}
`;

const vertex = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D heightMap;
uniform sampler2D waves;
uniform sampler2D terrain;
uniform mat3 basis;
uniform vec3 eye;
uniform vec2 lens;
uniform float focal;
uniform int strips;
uniform bool reflection;
uniform bool foliage;
${shadows}
out vec2 coord;
out vec3 view;
out vec3 world;
flat out vec4 leaf;

vec2 forestUV(vec2 p) {
  return .5+(p-vec2(2000.,160.))*vec2(1.,-1.)/4540.;
}
float crest(vec2 p, vec2 width) {
  vec2 delta=p/width;
  return exp(-dot(delta,delta));
}
float ground(vec2 p) {
  vec2 uv=.5+(p-vec2(2000.,160.))*vec2(1.,-1.)/6144.;
  float z=textureLod(heightMap,uv,1.15).r*510.-98.;
  z*=smoothstep(360.,1180.,p.x);
  float east=smoothstep(2620.,3780.,p.x);
  if(east<=0.)return z;
  float weather=textureLod(waves,p*.000137,0.).b-.5;
  float rock=textureLod(waves,p*.00063,1.).b-.5;
  float cut=textureLod(waves,p*.00218,2.).b-.5;
  vec2 q=p+vec2(144.,-87.)*weather+vec2(106.,54.)*rock;
  float bend=q.y-115.-214.*sin(.0037*q.x);
  float valley=exp(-bend*bend/208000.);
  float ridge=z*(.887-.62*valley)+weather*104.+rock*31.;
  float shore=q.x+65.*sin(q.y*.011)+24.*sin(q.y*.041)+235.*valley;
  ridge=mix(ridge,-53.,smoothstep(3280.,4810.,shore));

  float headland=crest(vec2(q.x-4510.+q.y*.68,q.y+682.),vec2(441.,792.));
  float spur=crest(vec2(q.x-3900.-q.y*.66,q.y-819.),vec2(618.,695.));
  float point=crest(vec2(q.x-5730.-q.y*.475,q.y-517.),vec2(315.,720.));
  float far=crest(vec2(q.x-4430.+q.y*.47,q.y+163.),vec2(290.,551.));
  float coast=227.*headland+171.*spur+123.*point+105.*far-62.;
  float eroded=max(ridge,coast)+31.*rock+20.*cut+4.7*sin(.06*p.y);
  return mix(z,eroded,east);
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
    ivec2 cell=ivec2(gl_VertexID/512,gl_VertexID%512);
    float id=float(cell.y*512+cell.x);
    vec3 key=hash(id+1.);
    vec2 p=vec2(520.,-1880.)+(vec2(cell)+key.xy)*vec2(11.18,8.58);
    if(!fromSun&&(p.x>eye.x+80.||abs(p.y-eye.y)>1.78*(eye.x-p.x)+180.))return;
    vec3 sampleColor=textureLod(terrain,forestUV(p),1.5).rgb;
    float forest=(sampleColor.g-sampleColor.r)*1.8+sampleColor.g-sampleColor.b;
    float density=smoothstep(.013,.108,forest)*(1.-smoothstep(.23,.49,sampleColor.r));
    density=max(density,.46*smoothstep(740.,1610.,p.x)*(1.-smoothstep(.27,.57,sampleColor.r)));
    float woodland=smoothstep(2360.,3480.,p.x);
    density=mix(density,.84+.15*sampleColor.g,woodland);
    if(density<key.z||(sampleColor.b>.37&&woodland<.1))return;
    float h=ground(p);
    if(h< -3.|| (reflection&&h>94.))return;
    vec3 tree=hash(id+219805.);
    vec3 branch=hash(id+float(gl_InstanceID)*118181.+91312.);
    float radius=(2.78+5.7*tree.x)*(.77+.4*density)*(.67+.33*smoothstep(0.,17.,h));
    float a=branch.x*6.283185;
    float level=float(gl_InstanceID)/3.;
    vec2 axis=vec2(cos(a),sin(a));
    float diameter;
    float kind=level;
    if(h<1.43+2.79*key.z) {
      if(woodland<.71)return;
      diameter=1.38+3.51*branch.y;
      world=vec3(p+axis*branch.z*4.6,max(.1,h+diameter*.13));
      kind=4.;
    } else if(tree.y<.26+.62*woodland){
      diameter=radius*(1.08+.8*level)*(.91+.23*branch.y);
      float top=h+radius*(2.65+1.22*tree.y)*(1.-.82*pow(level,1.184));
      world=vec3(p+axis*radius*level*.144,top);
      kind+=2.;
    }else {
      diameter=radius*(1.26+branch.y*.54);
      float top=h+radius*(1.47+.41*tree.y-level*1.05);
      world=vec3(p+axis*radius*(.24+.39*level),top);
    }
    leaf=vec4(tree.z,branch.y,kind,diameter);
    gl_PointSize=clamp(diameter*focal/max(1.,dot(world-eye,basis[2])),1.,176.);
  } else {
    vec2 site=vec2(float(strips-1-gl_InstanceID+gl_VertexID%2),float(gl_VertexID/2));
    vec2 p=vec2(380.,-2912.)+site*vec2(12.05,12.);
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
${shadows}
in vec2 coord;
in vec3 view;
in vec3 world;
flat in vec4 leaf;
uniform highp sampler2DShadow sunlightMap;
out vec4 color;

${valleyAir}
float field(vec2 p) {
  return texture(waves,p).b-.5;
}
float lightAt(vec3 p) {
  vec3 q=castShadow(p);
  q.z-=.00042;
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

  vec3 light=vec3(1.,.81,.57);
  vec3 sky=vec3(.46,.585,.744);
  vec3 rgb;
  if(foliage&&leaf.z>3.) {
    vec2 local=(gl_PointCoord-.5)*vec2(2.,-2.62);
    if(reflection)local.y=-local.y;
    float rough=field(.071*local+leaf.xy)+.4*field(.139*local);
    float r=dot(local,local)+.57*rough;
    if(r>.93||local.y<-.64)discard;
    float z=sqrt(max(0.,1.-r));
    vec3 n=normalize(basis*vec3(local.x,local.y+rough,-z)+vec3(0.,0.,.42));
    rgb=vec3(.315,.314,.284)*(.73+rough*.52)*(.69+.29*n.z);
    rgb+=vec3(.23,.138,.055)*max(0.,dot(n,sun))*lightAt(world);
    rgb*=smoothstep(-.77,-.134,local.y);
  } else if(foliage){
    vec2 q=gl_PointCoord;
    if(reflection)q.y=1.-q.y;
    vec2 cell=floor(fract(leaf.xy*27.)*2.);
    if(leaf.z>=2.) {
      float branch=.083*sin(31.4*q.y+leaf.y*6.3);
      float extent=clamp(.025+(.827+branch)*q.y+.42*(leaf.z-2.),.066,1.);
      q.x=.5+(q.x-.5)/extent;
      if(abs(q.x-.5)>.5)discard;
    }
    vec4 crown=texture(materials,vec3((cell+q)*.5,2.),-1.4);
    if(crown.a<.514)discard;
    vec3 branch=crown.rgb/crown.a;
    vec2 slope=(branch.xy-.5)*vec2(1.91,-1.91);
    vec3 facing=vec3(slope,-sqrt(max(.064,1.-dot(slope,slope))));
    vec2 offset=(q-.5)*vec2(1.,-1.);
    float rise=sqrt(max(0.,.18-dot(offset,offset)));
    vec3 position=world+basis*vec3(offset,-rise*.85)*leaf.w;
    vec3 n=normalize(basis*(facing+vec3(offset*1.66,.15-rise))+vec3(0.,0.,.27));
    vec3 base=mix(vec3(.054,.139,.11),vec3(.237,.337,.145),leaf.x);
    float direct=max(0.,dot(n,sun));
    float bright=lightAt(position);
    float ambient=.707+.531*n.z;
    float shade=.48+.88*branch.z;
    if(leaf.z>=2.) {
      shade*=1.03-.33*(leaf.z-2.);
      base*=vec3(.895,.949,1.011);
    }else if(leaf.z>0.)shade*=.74+.27*leaf.y;
    float glow=pow(max(0.,dot(normalize(view),sun)),6.);
    float edge=pow(clamp(1.+dot(n,normalize(view)),0.,1.),2.);
    rgb=base*(sky*(ambient+.28)+light*bright*(.29+1.19*direct))*shade;
    rgb+=vec3(.486,.267,.083)*bright*(.24+.74*glow)*(.29+edge+direct)*branch.z;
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
    vec3 dry=mix(vec3(.343,.294,.189),vec3(.503,.431,.265),.47+rough+.37*blotch);
    vec3 base=mix(land*vec3(.86,.85,.75),dry,.77*(1.-green));
    base*=.87+.16*field(p*.032)+.24*field(p*.065);
    base+=vec3(.042,.034,.018)*(1.-green);
    float woodland=smoothstep(2190.,3490.,world.x);
    vec3 bark=mix(vec3(.117,.176,.096),vec3(.279,.321,.165),smoothstep(-.023,.258,rough+blotch*.43));
    base=mix(base,bark,woodland);
    float granite=1.-smoothstep(2.,10.,world.z+rough*15.);
    granite=max(granite,woodland*(1.-smoothstep(.51,.781,n.z+rough*.25)));
    base=mix(base,vec3(.247,.246,.211),granite);
    base*=1.-.33*(1.-smoothstep(.2,1.49,world.z));
    base=mix(base,base*vec3(.74,.83,.74),green);
    float shade=1.-.29*green-.19*shrub;
    float detail=texture(waves,p*.005).g-.5;
    base*=1.+.21*blotch+.32*rough+.32*detail;
    rgb=base*(sky+light*(.09+1.26*direct))*shade;
    rgb+=vec3(.087,.081,.064)*granite*(1.+.58*rough);
    rgb*=mix(.63,1.,smoothstep(.0,2.68,world.z));
  }
  vec3 ray=normalize(view);
  float weight=smoothstep(520.,820.,world.x);
  weight*=smoothstep(129.,195.,distance(world.xy,vec2(623.,-118.)));
  if(weight<.01)discard;
  color=vec4(reflection ? rgb : aerial(rgb,ray,world,dist),weight);
}`;

export async function createPass(
  gl: WebGL2RenderingContext,
  signal: AbortSignal,
  forest: Surface,
  elevation: Surface,
) {
  const program = await linkInBackground(gl, vertex, fragment, signal);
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
  const strips = uniform("strips");
  function landscape(east: number) {
    const columns = Math.min(492, Math.max(0, Math.ceil((east - 380) / 12.05)));
    const trees = Math.min(512, Math.max(0, Math.ceil((east - 520) / 11.18)));
    gl.uniform1i(strips, columns);
    gl.uniform1i(foliage, 0);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 1026, columns);
    gl.uniform1i(foliage, 1);
    gl.drawArraysInstanced(gl.POINTS, 0, 512 * trees, 4);
  }
  gl.uniform1i(uniform("fromSun"), 1);
  const shadow = shadowMap(
    gl,
    6,
    gl.drawingBufferWidth < 1800 ? 2048 : 3072,
    () => landscape(6500),
  );
  gl.uniform1i(uniform("fromSun"), 0);
  return {
    draw(v: CampusCamera, mirror = false) {
      gl.useProgram(program);
      gl.uniform3fv(eye, v.eye);
      gl.uniformMatrix3fv(basis, false, v.basis);
      gl.uniform2f(
        lens,
        (2 * gl.drawingBufferHeight) / (gl.drawingBufferWidth * v.lens),
        2 / v.lens,
      );
      gl.uniform1f(focal, gl.drawingBufferHeight / (v.lens * (mirror ? 2 : 1)));
      gl.uniform1i(reflection, mirror ? 1 : 0);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      landscape(v.eye[0] + 185);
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
