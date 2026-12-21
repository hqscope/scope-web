import { sunlight, skyLight } from "./daylight";
import { stadiumMaterial } from "./stadium";
const cityUniforms = `
uniform int pass;
uniform sampler2D heightMap;
vec2 atlas(vec2 p) {
  return .5+(p+vec2(12000.,0.))*vec2(1.,-1.)/60000.;
}
uniform vec2 resolution;
uniform mat3 camera;
uniform vec3 eye;
uniform float lens;

vec3 projectSun(vec3 p) {
  return lightSpace(p)/vec3(1620.,396.,3500.)+vec3(.5,.368,.5);
}
`;

export const cityVertex = `#version 300 es
precision highp float; precision highp int;
${sunlight}
${cityUniforms}
layout(location=0) in vec3 position;
layout(location=1) in vec2 surface;
layout(location=2) in vec4 footprint;
layout(location=3) in vec2 property;
float ground(vec2 p) {
  vec3 relief=textureLod(heightMap,atlas(p),0.).rgb;
  float z=relief.g*1020.-98.-dot(p,p)/12742000.;
  float weight=smoothstep(1430.,2950.,length(p))*(1.-smoothstep(340.,1680.,p.x));
  return z*weight;
}
out vec3 world;
flat out int material;
flat out float seed;
flat out float height;
out float lane;
void main(){
  // The fractional channel stores height for walls and diameter for foliage.
  material=int(surface.x);
  seed=surface.y;
  lane=surface.y;
  height=fract(surface.x)*500.;
  world=position;
  if(pass==2) {
    vec2 corner=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    gl_Position=vec4(corner*2.-1.,0.,1.);
    return;
  }
  float size=fract(surface.x)*20.;
  if(pass==4 || pass==5) {
    float angle=radians(property.x);
    float a=cos(angle),b=sin(angle);
    vec2 c=footprint.xy;
    float h=property.y;
    int i=gl_VertexID;
    float base=ground(c);
    if(pass==5&&length(c)>7200.){
      gl_Position=vec4(0.,0.,2.,1.);
      gl_PointSize=1.;
      return;
    }
    seed=fract(dot(c,vec2(.580729,.23717)));
    if(pass==4) {
      vec2 q=vec2((i==1||i==2||i==5||i==6||i==9)?.5:-.5,i>=8?0.:((i&2)!=0?.5:-.5));
      float pitch=(h>13.||footprint.w>26.)?0.:.23*footprint.w;
      float z=i<4?-max(4.,.27*h):(i<8?h:h+pitch);
      world=vec3(c+mat2(a,b,-b,a)*(q*footprint.zw),base+z);
      material=25;
      height=h;
    }else{
      float angle=seed*6.283185+float(i)*2.1931;
      size=(6.15+6.*fract(angle*5.317))*smoothstep(1140.,1810.,length(c)+260.*seed);
      vec2 d=vec2(cos(angle),sin(angle))*(.63*footprint.zw+3.);
      world=vec3(c+mat2(a,b,-b,a)*d,base+size*.61);
      seed=fract(angle*3.329);
      height=size*25.;
      material=8;
    }
  } else if(pass==3) {
    vec2 grid=vec2(gl_VertexID/2,gl_InstanceID+gl_VertexID%2);
    vec2 p=(grid-256.)*(60000./512.)-vec2(12000.,0.);
    world=vec3(p,ground(p));
    material=0;
  } else if(material==22||material==23) {
    world.z-=98.+dot(position.xy,position.xy)/12742000.;
  }
  if(pass==0) {
    gl_Position=vec4(projectSun(position)*2.-1.,1.);
    gl_PointSize=size*1.81;
    return;
  }
  if(pass==6) {
    gl_Position=vec4(position.xy/512.,0.,1.);
    gl_PointSize=size*2.;
    return;
  }
  vec3 v=(world-eye)*camera;
  gl_Position=vec4(v.xy*vec2(resolution.y/resolution.x,1.)*2./lens,v.z-4.,v.z);
  gl_PointSize=clamp(size*resolution.y/(v.z*lens),1.,174.);
}
`;

export const cityFragment = `#version 300 es
precision highp float; precision highp int;
${skyLight}
${cityUniforms}
uniform sampler2D map;
uniform sampler2D turf;
uniform sampler2D graniteMap;
uniform sampler2D localMap;
uniform sampler2D regionalMap;
uniform highp sampler2DArray tiles;

uniform highp sampler2DShadow shade;
uniform sampler2D heights;
uniform float clock;
in vec3 world;
flat in int material;
flat in float seed;
flat in float height;
in float lane;
out vec4 color;

float hash(vec2 p) {
  vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));
  a+=dot(a,a.yzx+19.19);
  return fract((a.x+a.y)*a.z);
}
float noise(vec2 p) {
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}

${stadiumMaterial}
float skyView(vec3 p,vec3 n){
  float edge=max(abs(p.x),abs(p.y));
  if(edge>500.)return 1.;
  vec2 uv=.5+p.xy/1024.;
  vec2 axis=vec2(.88,.47);
  float blocked=0.;
  for(int i=0;i<4;i++){
    vec2 d=axis+n.xy*1.34;
    float wall=textureLod(heights,uv+d*.00185,1.17).r*100.-p.z;
    float grove=textureLod(heights,uv+d*.0083,3.53).r*100.-p.z;
    blocked+=.63*smoothstep(.25,4.8,wall)+.37*smoothstep(.72,13.,grove);
    axis=vec2(axis.y,-axis.x);
  }
  return 1.-.161*blocked*(1.-smoothstep(360.,495.,edge));
}

float sunlight(vec3 p){
  vec3 q=projectSun(p);
  float edge=max(abs(q.x-.5),abs(q.y-.5));
  if(edge>=.49)return .86;
  q.z-=.00039;
  float light=.25*(texture(shade,q+vec3(-.00015,.00034,0.))
                  +texture(shade,q+vec3(-.00034,-.00015,0.))
                  +texture(shade,q+vec3(.00015,-.00034,0.))
                  +texture(shade,q+vec3(.00034,.00015,0.)));
  return mix(light,.86,smoothstep(.37,.49,edge));
}

vec3 tower(vec3 p, vec3 normal, int kind) {
  float offset=abs(p.x)>abs(p.y)?p.y:p.x;
  float x=abs(offset);
  float y=p.z;
  if(kind==5)return vec3(.073,.067,.052);
  if(kind==7)return vec3(.27,.322,.231);
  if(kind==16)return vec3(.276,.294,.243);
  if(kind==9){
    float ring=.087*pow(abs(sin(y*23.)),26.);
    return mix(vec3(.514,.394,.237),vec3(.248,.35,.288),smoothstep(.461,.854,noise(p.xy*3.1+y*.94)))+ring+.06*noise(p.xy*18.);
  }
  vec2 uv=abs(normal.z)>.8?p.xy:vec2(offset,y);
  vec2 slab=uv*vec2(.71,1.75);
  slab.x+=.5*mod(floor(slab.y),2.);
  vec2 seam=abs(fract(slab)-.5);
  float grain=noise(uv*22.);
  vec3 granite=vec3(.771,.767,.735)*(.878+.053*grain+.076*hash(floor(slab)));
  granite*=1.-.138*smoothstep(.477,.51,max(seam.x,seam.y));
  granite=mix(granite,texture(graniteMap,uv*.25).rgb*.863,.86);
  if(kind==6)return mix(granite,vec3(.806,.799,.769),.47);
  if(kind==4){
    vec2 q=vec2(offset,y-52.36);
    float r=length(q);
    if(r<2.96)granite=mix(granite,vec3(.81,.805,.775),.34);
    granite*=1.-.23*(1.-smoothstep(.008,.036,abs(r-2.94)));
    float frame=max(y-52.3,x);
    granite*=1.-.23*(1.-smoothstep(.028,.063,abs(frame-3.67)));
    granite*=1.-.14*(1.-smoothstep(.024,.079,abs(frame-3.52)));
    if(y<47. && x<.196 && fract((y-4.)/8.)<.243)granite*=.23;
  }
  if(kind==3 && y>68.41&&y<69.732 && x<3.71){
    vec2 q=vec2(mod(offset+1.2,2.4)-1.2,y-68.43);
    float r=length(q);
    float joint=abs(fract(atan(q.y,q.x)*3.502)-.5);
    if(r>.968&&r<1.178)granite*=.77+.23*smoothstep(.017,.067,joint);
  }
  if(kind==10) {
    if(y<60.){
      vec2 q=vec2(fract(offset/1.003+.5)-.5,(y-58.057)*1.338);
      float r=length(q);
      float bevel=sin((r-.248)*63.)*(1.-smoothstep(.134,.162,abs(r-.336)));
      float shape=1.-.38*(1.-smoothstep(.012,.047,abs(r-.355)));
      shape+=.198*bevel*dot(q,vec2(-1.53,1.51));
      if(abs(q.x)>.387)shape-=.16*(1.-smoothstep(.01,.073,abs(abs(q.y)-.181)));
      granite*=shape;
    } else if(y<72.){
      float u=fract(offset/1.013+.5)-.5;
      float arch=y-70.949-u*u*1.32;
      float ridge=1.-smoothstep(.112,.235,abs(arch));
      float leaf=.58+.42*cos(62.*u-12.*abs(arch));
      float border=1.-smoothstep(.02,.09,abs(arch+.185));
      granite*=.968+ridge*(leaf*.362-.233)+.117*sin(arch*19.)*ridge-.249*border;
    } else {
      vec2 q=vec2(abs(mod(offset+1.2,2.4)-1.2),y-73.596);
      float frame=max(q.x*.786,abs(q.y));
      float opening=max(q.x-.848,abs(q.y)-.495);
      float arch=length(vec2(q.x-.372,q.y+.177));
      float cusp=length(vec2(q.x,q.y+.22));
      float stone=1.-smoothstep(.037,.107,abs(arch-.354));
      stone=max(stone,1.-smoothstep(.02,.095,abs(cusp-.221)));
      stone=max(stone,1.-smoothstep(.005,.104,abs(q.x-.33*max(q.y,0.))));
      granite*=mix(.253+.762*stone,.987,smoothstep(-.01,.066,opening));
      granite*=1.-.21*(1.-smoothstep(.036,.081,abs(frame-.692)));
    }
  }
  float capDistance=min(abs(y-70.51),abs(y-59.1));
  granite*=1.-.14*exp(-capDistance*3.61)*(.63+.37*noise(vec2(offset*18.,y*.47)));
  return granite;
}

vec3 facade(vec3 p,vec3 n,vec3 v, out vec3 reflected){
  vec2 tangent=vec2(n.y,-n.x);
  vec2 at=vec2(dot(p.xy,tangent),-p.z);
  bool low=height<37.;
  int style=low?(seed<.27?0:seed<.47?1:seed<.72?3:seed<.93?4:7):3+int(floor(seed*5.));
  float floors=style<2?6.:(style==5?8.:12.);
  float stride=style==3?2.78:style==4?2.93:style==6?3.12:3.68;
  float rise=low?3.94:3.71;
  vec2 span=vec2(floors*stride,floors*rise);
  vec2 uv=at/span+vec2(seed*6.,style<2?.49:.013);
  vec4 tile=textureGrad(tiles,vec3(uv,float(style)),dFdx(at)/span,dFdy(at)/span);
  float glass=clamp((1.-tile.a)*2.,0.,1.);
  float level=height-p.z;
  float wallLight=.949+.216*cos(seed*41.);
  vec3 concrete=mix(vec3(.905,.965,1.014),vec3(1.158,1.077,.914),.486+.439*sin(seed*83.112));
  vec3 wall=tile.rgb*concrete*wallLight;
  if(low)wall=mix(wall,vec3(.767,.726,.678)*(.44+tile.g),.514);
  if(seed<.124)wall*=vec3(1.01,.752,.589);
  if(seed>.784)wall*=vec3(.841,.918,1.017);
  vec2 bay=at/vec2(2.82,rise);
  float room=hash(floor(bay)+seed);
  vec3 ray=reflect(v,n);
  vec3 sky=horizon(ray);
  float viewHeight=clamp(p.z/max(height,1.),0.,1.);
  float fresnel=pow(clamp(1.-abs(dot(n,v)),0.,1.),3.);
  vec3 blue=mix(vec3(.297,.472,.581),vec3(.578,.637,.684),seed);
  float tint=.47+.27*viewHeight+.17*fresnel+.12*smoothstep(-.44,.099,ray.z);
  float beam=pow(max(0.,dot(ray,normalize(sun))),68.);
  float silhouette=noise(vec2(ray.x*15.+p.x*.066,ray.y*16.+p.y*.072));
  float city=1.-smoothstep(.03,.095,ray.z+.004*p.z-.194-.38*silhouette);
  vec3 reflectedSky=sky*blue*(.77+.27*room)*tint;
  reflectedSky*=1.-.49*city;
  reflectedSky+=vec3(1.32,.984,.642)*beam;
  float glow=smoothstep(.88,1.,room)*(.29+.485*tile.r);
  reflected=glass*(reflectedSky+vec3(1.,.734,.459)*glow);
  float cornice=smoothstep(.046,.15,level)*(1.-smoothstep(.33,.653,level));
  return mix(wall,tile.rgb*.618,glass)*(.993-.284*cornice);
}

void main(){
  vec2 screen=(gl_FragCoord.xy-resolution*.5)/resolution.y;
  vec3 direction=normalize(camera*vec3(screen*lens,1.));
  if(pass==2){
    color=vec4(horizon(direction),1.);
    return;
  }
  vec3 p=world;
  vec3 n=normalize(cross(dFdx(p),dFdy(p)));
  vec3 albedo;
  vec3 reflected=vec3(0.);
  float ao=1.;
  if(material==8){
    vec2 q=gl_PointCoord;
    float variation=.46+.446*sin(fract(seed)*15.1);
    float sprite=floor(fract(seed*19.31)*4.);
    vec2 cell=vec2(mod(sprite,2.),floor(sprite*.5));
    vec2 coord=(cell+q)*.5;
    vec4 cluster=texture(tiles,vec3(coord,2.),-1.02);
    if(cluster.a<.416)discard;
    if(pass==0)return;
    if(pass==6){
      color=vec4(p.z*.01);
      return;
    }
    vec3 channels=cluster.rgb/max(cluster.a,.56);
    vec2 slope=clamp((channels.xy-.5)*vec2(1.91,-1.91),vec2(-1.),vec2(1.));
    vec3 facing=normalize(vec3(slope,-sqrt(max(.061,1.-dot(slope,slope)))));

    vec2 bend=(q-.5)*vec2(1.,-1.);
    float bulb=sqrt(max(.001,.234-dot(bend,bend)));
    n=normalize(camera*(facing+vec3(bend*1.36,.26-bulb))+vec3(0.,0.,.42));
    p+=camera*vec3(bend,-bulb*.62)*(height*.04);
    vec3 pine=mix(vec3(.064,.139,.111),vec3(.181,.268,.157),variation);
    vec3 oak=mix(vec3(.073,.127,.089),vec3(.247,.314,.162),variation);
    albedo=mix(oak,pine,step(1.,seed))*(.44+1.11*channels.z);
    ao=.68+.31*channels.z;
    reflected=(1.-facing.z)*vec3(.017,.024,.021);
  }
  if(pass==0)return;
  if(pass==6){
    color=vec4(p.z*.01);
    return;
  }
  vec2 address=p.xy*vec2(1.,-1.);
  vec3 mapColor=vec3(0.);
  if(material==0||material==2){
    mapColor=texture(map,.5+address/1920.).rgb;
    vec3 local=texture(localMap,.5+(address+vec2(6.06,-6.79))/4000.).rgb;
    mapColor=mix(mapColor,local,smoothstep(797.,946.,length(p.xy)));
  }
  float water=0.;
  if(material==0) {
    if(n.z<-.03)n=-n;
    vec2 loc=p.xy;
    vec3 region=texture(regionalMap,atlas(loc)).rgb;
    if(length(loc)>3500.){
      vec2 relief=texture(heightMap,atlas(loc)).gb;
      float sea=smoothstep(.024,.104,region.g-region.r);
      float gap=smoothstep(.78,.95,min(region.r,region.g));
      water=max(gap,max(smoothstep(.21,.74,relief.y),sea*(1.-smoothstep(.002,.006,relief.x))));
      vec2 waves=vec2(loc.y*.0029,loc.x*.048);
      float swell=noise(waves+vec2(clock*.14,-clock*.16));
      swell=mix(swell,.5,smoothstep(1.,7.,fwidth(waves.y)));
      float flash=pow(max(0.,dot(direction,sun*vec3(1.,1.,-1.))),67.);
      float streak=noise(loc*vec2(.00038,.00072)+clock*.007);
      vec3 reflection=mix(vec3(.172,.282,.366),vec3(.431,.525,.59),streak);
      reflection+=vec3(1.,.74,.394)*flash*(.44+1.22*swell*swell);
      reflection+=amber*.27*smoothstep(.58,.77,swell)*flash;
      region=mix(region,reflection,water);
    }
    mapColor=mix(mapColor,region,smoothstep(1230.,1960.,length(loc)));
    float planted=smoothstep(-.018,.101,mapColor.g-mapColor.r+.49*(mapColor.g-mapColor.b));
    vec3 street=mix(vec3(.471,.44,.401),vec3(.179,.247,.112),planted);
    street*=.86+.28*smoothstep(.024,.49,mapColor.g);
    mapColor=mix(mapColor,street,.824*(1.-smoothstep(594.,1280.,length(loc))));
    albedo=mapColor*(.713+.22*noise(loc*.317)+.307*noise(loc*1.936));
    vec2 blocks=abs(fract(loc*.46)-.5);
    float paving=smoothstep(.39,.52,max(blocks.x,blocks.y));
    albedo*=1.-.098*paving*(1.-smoothstep(230.,412.,length(p-eye)));
  } else if(material==1) {
    albedo=facade(p,n,direction,reflected);
    ao=mix(.68,1.,smoothstep(.0,13.,p.z));
  } else if(material==2) {
    vec2 squares=p.xy*.39+seed*17.;
    float vents=hash(floor(squares));
    float roof=.82+.12*noise(p.xy*.17)+.06*noise(p.xy*3.);
    albedo=mix(vec3(.691,.657,.596),mapColor,.14+.32*smoothstep(382.,830.,length(p.xy)));

    albedo=mix(albedo,mix(vec3(.696,.67,.624),vec3(.435,.432,.414),seed),.478);
    float joint=max(abs(fract(squares.x)-.5),abs(fract(squares.y)-.5));
    float waterline=smoothstep(.465,.518,joint);
    albedo*=roof*(1.-.134*waterline-.041*vents)*(.912+.178*cos(seed*93.));
    float warm=smoothstep(.077,.243,mapColor.r-mapColor.g)*smoothstep(359.,677.,length(p.xy));
    albedo=mix(albedo,albedo*vec3(1.21,.702,.465),warm*.78);
    if(vents>.971) {
      float vent=1.-smoothstep(.167,.263,length(fract(squares)-.5));
      albedo+=.123*(1.-smoothstep(.35,.39,joint))-.343*vent;
    }
    if(abs(n.z)<.75)albedo*=.57;
  } else if(material==13) {
    vec2 tiled=vec2(dot(p.xy,vec2(.962,.275)),dot(p.xy,vec2(-.275,.962)));
    vec2 course=abs(dot(n.xy,vec2(.962,.275)))<abs(dot(n.xy,vec2(-.275,.962)))?tiled:tiled.yx;
    vec2 cell=course*vec2(4.32,3.26);
    float aa=1.-smoothstep(.18,.89,max(fwidth(cell.x),fwidth(cell.y)));
    float ridge=sin(6.2832*cell.x);
    float row=fract(cell.y);
    float clay=.898+.196*noise(tiled*.41)+.17*aa*(.58*ridge+row-.41);
    albedo=vec3(.618,.322,.205)*clay;
  } else if(material==14){
    vec2 pane=abs(fract(vec2(dot(p.xy,vec2(.962,.275)),dot(p.xy,vec2(-.275,.962)))*.55)-.5);
    albedo=mix(vec3(.241,.293,.325),vec3(.735,.725,.663),smoothstep(.35,.49,max(pane.x,pane.y)));
  } else if(material==15) {
    albedo=mix(vec3(.292,.303,.323),vec3(.551,.557,.557),smoothstep(.22,.36,abs(fract(p.z*3.)-.5)));
  } else if(material==18 || material==32 || material==34 || material==37 || material==39){
    vec2 axes=mat2(.96152,-.27473,.27473,.96152)*p.xy;
    float face=abs(dot(n.xy,vec2(.96152,.27473)));
    vec2 at=vec2(face>.707?axes.y:axes.x,p.z);
    bool brick=material==39;
    bool modern=material==37||material==34;
    vec2 pitch=brick?vec2(2.78,4.29):modern?vec2(2.18,3.62):vec2(3.46,4.54);
    vec2 uv=(at-vec2(0.,1.09))/pitch;
    vec2 edge=abs(fract(uv)-.5);
    vec2 aa=min(vec2(.27),fwidth(uv)*.57);
    vec2 paneSize=modern?vec2(.43,.29):vec2(.253,.338);
    vec2 panel=1.-smoothstep(paneSize-aa,paneSize+aa,edge);
    float window=panel.x*panel.y;
    float grille=smoothstep(.024,.06+aa.x,edge.x)*smoothstep(.016,.041+aa.y,abs(edge.y-.142));
    float variation=hash(floor(uv));
    vec3 stone=texture(graniteMap,at*.166).rgb;
    stone*=vec3(.923,.892,.837);
    if(brick)stone*=vec3(.742,.447,.357);
    if(material==37)stone*=vec3(.527,.55,.527);
    vec3 pane=mix(vec3(.104,.165,.205),vec3(.33,.412,.476),variation);
    pane+=.16*(1.-grille);
    float side=1.-smoothstep(.01,.084+aa.x,abs(paneSize.x-edge.x));
    float sill=smoothstep(.465-aa.y,.53+aa.y,edge.y);
    albedo=mix(stone,pane,window);
    albedo*=1.-.24*sill-.11*side;
    reflected=window*mix(vec3(.044,.071,.084),vec3(.88,.528,.211),smoothstep(.862,.993,variation));
    if(abs(n.z)>.68){albedo=stone*.73;reflected=vec3(0.);}
    ao=.69+.31*smoothstep(0.,8.,p.z);
  } else if(material==33) {
    vec2 uv=abs(n.z)>.5?p.xy:vec2(p.x+p.y,p.z);
    albedo=texture(graniteMap,uv*.19).rgb*vec3(.891,.861,.816);
  } else if(material==35) {
    albedo=mix(vec3(.496,.471,.434),vec3(.813,.809,.748),noise(p.xy*.232));
  } else if(material==36) {
    vec2 brick=mat2(.96152,-.27473,.27473,.96152)*p.xy*vec2(3.58,7.2);
    brick.x+=.5*mod(floor(brick.y),2.);
    albedo=vec3(.536,.327,.244)*(.75+.25*noise(p.xy*.79)+.11*hash(floor(brick)));
  } else if(material==38) {
    albedo=vec3(.103,.196,.091)*(.74+.59*noise(p.xy*5.6));
  } else if(material==40||material==41) {
    float width=material==40?4.98:2.7;
    float aa=clamp(fwidth(lane)*.45,.012,.68);
    float curb=smoothstep(width-aa,width+aa,abs(lane));
    float gutter=1.-smoothstep(.0,.15+aa,abs(abs(lane)-width));
    vec3 concrete=vec3(.594,.567,.516);
    vec3 asphalt=material==40?vec3(.248,.262,.275):vec3(.349,.343,.337);
    albedo=mix(asphalt,concrete,curb)*(.83+.28*noise(p.xy*4.21)-.209*gutter);
    if(material==40){
      float paint=1.-smoothstep(.013,.18+aa,abs(lane));
      albedo=mix(albedo,vec3(.854,.658,.395),paint*.65);
    }
  } else if(material==42){
    albedo=mix(vec3(.086,.204,.212),vec3(.175,.398,.436),noise(p.xy*1.64+clock*.24));
    reflected=vec3(.109,.113,.146);
  } else if(material==43){
    albedo=vec3(.461,.424,.386)*(.65+.46*noise(p.xy*1.674));
  } else if(material==44){
    albedo=seed<.05?vec3(.576,.196,.121):mix(vec3(.131,.169,.197),vec3(.818,.794,.738),fract(8.71*seed));
  } else if(material==45){
    albedo=vec3(.075,.126,.159);
    reflected=vec3(.136,.118,.081)*seed;
  } else if(material==19){
    float slate=.865+.135*noise(vec2(p.x+p.y,p.z)*3.54);
    albedo=vec3(.245,.249,.256)*slate;
  } else if(material==20){
    vec2 slabs=abs(fract(p.xy*.667)-.5);
    float joint=smoothstep(.461,.509,max(slabs.x,slabs.y));
    albedo=vec3(.538,.519,.491)*(.871+.145*noise(p.xy*2.18)-.209*joint);
  } else if(material==21){
    float grass=.79+.3*noise(p.xy*.215)+.22*noise(p.xy*3.316);
    albedo=vec3(.235,.319,.126)*grass;
  } else if(material>=26&&material<=31){
    albedo=memorial(p,material);
    if(n.z<-.03)n=-n;
  } else if(material==25){
    if(abs(n.z)>.62) {
      vec3 roof=mix(vec3(.223,.242,.249),vec3(.611,.589,.545),seed);
      if(seed>.89)roof=vec3(.572,.318,.208);
      if(height>15.)roof=mix(roof,vec3(.663,.652,.621),.56);
      albedo=roof;
    } else {
      vec3 wall=mix(vec3(.419,.462,.485),vec3(.869,.791,.713),fract(seed*17.));
      albedo=wall*(.56+.23*noise(p.xy*.13));
    }
    if(length(p.xy)>7200.){
      albedo*=.49+.33*seed;
    }
    ao=.81+.187*seed;
  } else if(material==22){
    albedo=vec3(.448,.156,.093);
  } else if(material==23){
    albedo=vec3(.162,.214,.254);
  } else if(material==17){
    albedo=mix(vec3(.164,.115,.073),vec3(.244,.231,.181),seed);
  } else if(material!=8) {
    albedo=tower(p,n,material);
    if(p.z>59.68&&p.z<70.58)ao=.63+.37*smoothstep(4.43,5.5,max(abs(p.x),abs(p.y)));
  }
  float exposed=sunlight(p+n*.225);
  float direct=max(dot(n,sun),0.);
  float upward=max(0.,n.z);
  float visibility=skyView(p,n);
  vec3 skyFill=mix(vec3(.465,.514,.622),vec3(.713,.752,.848),upward);
  skyFill+=vec3(.118,.059,.034)*max(0.,n.x*.64-n.y*.74);
  vec3 light=skyFill*visibility+amber*exposed*(.066+1.39*sqrt(direct)*(.57+.47*upward));
  if(material==8) {
    float fringe=pow(1.-max(0.,-dot(n,direction)),2.);
    float through=max(0.,dot(direction,sun));
    float scatter=through*(.45+1.24*fringe+.57*direct);
    light+=vec3(1.62,.955,.292)*scatter*exposed;
    light*=.83+.36*upward;
    reflected+=vec3(.171,.082,.025)*scatter*exposed*visibility;
  }else if(material==3||material==4||material==6||material==10) {
    light+=vec3(.157,.112,.069)*smoothstep(8.,85.,p.z)*visibility;
  }
  vec3 rgb=(albedo*light+reflected)*ao;
  if(material==16)rgb+=vec3(.08,.081,.089);
  if(material==9){
    vec3 metal=reflect(direction,n);
    float shine=pow(max(0.,dot(metal,normalize(vec3(.52,.84,.04)))),6.);
    float rim=pow(max(0.,1.-abs(dot(n,direction))),1.43);
    rgb=albedo*(.337+.47*shine+.29*rim)+vec3(.18,.16,.117)*shine;
  }
  rgb=min(rgb,.8+.2*(1.-exp(-max(rgb-.80,vec3(0.))*5.)));
  float distanceToEye=length(p-eye);
  float airMass=distanceToEye/(1.+distanceToEye*.000131);
  float haze=1.-exp(-airMass*.000368);
  haze-=water*.073;
  if(material==22||material==23)haze-=.069;
  if(material==25&&length(p.xy)>7200.)haze-=.071;
  if(material==25&&length(p.xy)>4400.&&length(p.xy)<6000.)haze+=.069;

  vec2 scud=world.xy*.0035+vec2(.062,.025)*clock;
  float billows=noise(scud)+.55*noise(scud*2.92)+.29*noise(scud*9.03);
  float blanket=(.055*billows-.039)*exp(-world.z*.009);
  float edgeDistance=max(abs(p.x+12000.),abs(p.y));
  float fog=material==0?smoothstep(24300.,29900.,edgeDistance):0.;
  vec3 air=airLight(direction);
  vec3 backdrop=mix(air,daylight(atan(direction.x,direction.y),max(.0,direction.z),3.),.33+.67*smoothstep(15100.,28500.,edgeDistance));
  if(material==0){
    float shore=smoothstep(4900.,10200.,length(p.xy))*(1.-smoothstep(18300.,30800.,length(p.xy)));
    float coast=(1.-water)*shore;
    backdrop-=vec3(.077,.073,.067)*coast;
    backdrop+=vec3(.027,.033,.055)*water;
  }
  float beam=pow(max(0.,dot(direction,sun)),14.);
  float scatter=beam*(1.-exp(-distanceToEye*.0029));
  rgb+=vec3(.443,.214,.079)*scatter;
  if(material==0)haze*=1.-.31*smoothstep(44.,675.,p.z);
  float veil=clamp(fog+blanket*smoothstep(400.,1400.,length(p.xy)),0.,1.);
  haze=mix(haze,1.,veil);
  backdrop+=vec3(.036,.032,.029)*(1.-haze)*veil*(billows-.55);
  float grain=hash(gl_FragCoord.xy)-.5;
  vec3 lit=mix(rgb,backdrop,haze);
  color=vec4(lit+grain*.017,1.);
}
`;
