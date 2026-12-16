/* Aluminium, enamel, polished steel, brass and optical glass.
   Radiance comes from the sky and the shore in the working scene. */
(() => {
  'use strict';
  const T = window.Tekapo;

  // Colour in daylight, then metalness, roughness and grain scale.
  const stock = [
    [0x25262a, 0.49, 0.392, 0.22], // black anodised casting
    [0x21232a, 0.265, 0.277, 0.153], // painted tube
    [0x36383b, 0.59, 0.36, 0.21],
    [0x848589, 0.85, 0.315, 0.12],
    [0xc8ccca, 0.975, 0.141, 0.046],
    [0xd19c56, 0.94, 0.257, 0.086],
    [0xf58931, 0.65, 0.298, 0.071],
    [0xacb3ae, 0.891, 0.265, 0.128],
    [0x1c1e20, 0.02, 0.628, 0.345],
    [0x121315, 0.04, 0.812, 0.16],
    [0x142e43, 0.45, 0.18, 0.002],
    [0xaebac1, 0.95, 0.097, 0.001],
    [0x143e49, 0.48, 0.13, 0.001],
    [0x242324, 0.13, 0.456, 0.176],
    [0xbcc5c2, 0.782, 0.34, 0.128],
    [0x252525, 0.361, 0.451, 0.222],
    [0xaaaaa9, 0.886, 0.184, 0.058],
    [0x27343e, 0.721, 0.361, 0.166],
    [0x060708, 0.04, 0.775, 0.278],
    [0x913e12, 0.781, 0.303, 0.235],
    [0x686266, 0.095, 0.81, 0.539],
    [0x494647, 0.045, 0.87, 0.436],
    [0x675533, 0.0, 0.75, 0.417],
    [0x9a6939, 0.0, 0.718, 0.388],
    [0x262729, 0.66, 0.36, 0.17],
    [0x0a1422, 0.0, 0.093, 0.001],
    [0xcbc6af, 0.936, 0.253, 0.146],
    [0xa22818, 0.06, 0.38, 0.036]
  ];
  const pigment = new Float32Array(
    stock.flatMap(([hex, metal]) => [
      ...[16, 8, 0].map((n) => Math.pow(((hex >>> n) & 255) / 255, 2.2)),
      metal
    ])
  );
  const finish = new Float32Array(stock.flatMap(([, , r, k]) => [r, k]));

  const vertex = `#version 300 es
  precision highp float;
  layout(location=0) in vec3 objectPoint;
  layout(location=1) in vec3 normal;
  layout(location=2) in vec2 uv;
  layout(location=3) in vec4 surface;
  layout(location=4) in vec4 access;
  layout(location=5) in float lantern;
  out float redLight;
  uniform mat4 viewProjection;
  out vec3 P,N,finishData;
  out vec2 st;
  out vec4 lightAccess;
  flat out int material;
  void main() {
    gl_Position=viewProjection*vec4(objectPoint,1.);
    P=objectPoint; N=normal; st=uv;
    material=int(surface.x+.5);
    finishData=surface.yzw;
    lightAccess=access;
    redLight=lantern;
  }
  `;

  const fragment = `#version 300 es
  precision highp float;
  precision highp int;
  in vec3 P,N,finishData;
  in vec2 st;
  in vec4 lightAccess;
  in float redLight;
  flat in int material;
  uniform vec4 pigment[28];
  uniform vec2 treatment[28];
  uniform sampler2D indexMark,focalMark;
  uniform sampler2D beachLight,footLight,panorama;
  const vec3 lamp=vec3(${T.rig.lamp.join(',')});
  uniform vec3 eyePoint;
  out vec4 colour;
  ${T.viewSource}
  ${T.grain}
  ${T.ranges}
  ${T.refraction}

  float sat(float x) {return clamp(x,0.,1.);}
  float sq(float x) {return x*x;}
  float vpow(float x) {return x*x*x*x*x;}
  vec3 fresnel(vec3 f0,float theta) {
    return f0+(1.-f0)*vpow(1.-sat(theta));
  }
  vec3 direct(vec3 n,vec3 v,vec3 l,float rough,float size,vec3 albedo,vec3 f0) {
    float nv=max(.006,dot(n,v)),nl=max(.0,dot(n,l));
    vec3 h=normalize(v+l);
    float nh=max(.0,dot(n,h));
    float a=rough*rough+size;
    float a2=a*a;
    float D=a2/(PI*sq(nh*nh*(a2-1.)+1.));
    float gv=nl*sqrt(nv*nv*(1.-a2)+a2);
    float gl=nv*sqrt(nl*nl*(1.-a2)+a2);
    float vis=.5/max(.00001,gv+gl);
    vec3 F=fresnel(f0,max(.0,dot(v,h)));
    return nl*((1.-F)*albedo/PI+D*vis*F);
  }
  // Long-distance radiance and the immediately surrounding shore. The
  // same Milky Way, snowy ridge, and water illuminate the glass and tube.
  vec3 surroundings(vec3 ray,float mip) {
    vec2 angles=orientation(ray);
    vec2 uv=angles/(vec2(2.,1.)*PI)+.5;
    float expansion=clamp(-log2(max(.049,length(ray.xz))),.0,2.);
    vec3 a=textureLod(panorama,uv,mip+.38*expansion).rgb;
    return a*a;
  }
  vec3 film(vec3 v){
    vec3 linear=max(v,.0);
    // Compress highlights in light, ahead of the common display curve.
    return pow(linear/(1.+linear),vec3(.485));
  }

  // One MgF2-like thin film on the air / flint boundary. Average both
  // polarisations. The interference term changes with viewing angle.
  vec3 coating(float c,float thickness){
    const float n=1.38,k=1.62408;
    c=clamp(c,.012,1.);
    float t=sqrt(1.-(1.-c*c)/(n*n));
    float g=sqrt(1.-(1.-c*c)/(k*k));
    vec2 a=vec2((c-n*t)/(c+n*t),(n*c-t)/(n*c+t));
    vec2 b=vec2((n*t-k*g)/(n*t+k*g),(k*t-n*g)/(k*t+n*g));
    vec3 phase=4.*PI*n*thickness*t/vec3(656.3,546.1,486.1);
    vec3 s=2.*a.x*b.x*cos(phase);
    vec3 p=2.*a.y*b.y*cos(phase);
    return .5*((a.x*a.x+b.x*b.x+s)/(1.+sq(a.x*b.x)+s)+
               (a.y*a.y+b.y*b.y+p)/(1.+sq(a.y*b.y)+p));
  }

  // Reflectance lobes associated with the two shoulders of the seat.
  // When zoomed in they move past one another as the head turns.
  vec3 externalReturn(vec3 point,vec3 ray,float mip) {
    vec3 toEye=vec3(eyePoint.xy, -eyePoint.z)-point;
    float depth=max(.01,length(toEye));
    float tilt=length(cross(ray,toEye/depth));
    float shadow=clamp(48./(depth+36.),.0,.995);
    float open=mix(.021,1.,smoothstep(shadow-.093,shadow+.125,tilt));
    open*=mix(.008,1.,smoothstep(15.,77.,eyePoint.z));
    float cone=clamp(3.3/max(34.,depth),.005,.092);
    vec3 outside=surroundings(worldRay(ray),log2(326.*cone)+mip);
    vec2 trim=point.xy+ray.xy*(-.831-point.z)/min(-.001,ray.z);
    float r=length(trim);
    if(r>13.75) {
      vec3 side=vec3(normalize(trim),0.);
      vec3 liner=surroundings(worldRay(reflect(ray,side)),4.7);
      float shine=pow(1.-sat(dot(ray,side)),3.);
      float ledge=exp(-sq((r-14.122)/.124));
      float seat=smoothstep(13.91,14.09,r);
      outside=mix(outside,liner*(.137+.62*shine),seat);
      outside+=vec3(.088,.103,.133)*ledge*(.41+.59*shine);
    }
    vec2 guard=point.xy+ray.xy*(-8.1-point.z)/min(-.001,ray.z);
    return mix(outside,vec3(.0016,.0021,.0034),smoothstep(20.5,22.2,length(guard)))*open;
  }

  // The inner ghost passes outward through the same cemented pair.
  vec3 insideReturn(vec3 p,vec3 d,float mip,float f2,float sk) {
    if(d.z>=-.06)return vec3(0.);
    float clear=1.-smoothstep(12.83,14.22,length(p.xy));
    vec3 inner=meet(p,d,2.588824,22.98906);
    d=refract(d,-inner,sk/f2);
    if(d.z>=-.02)return vec3(0.);
    vec3 front=meet(p,d,0.,139.6648);
    d=refract(d,-front,f2);
    if(d.z>=-.02||clear<=.001)return vec3(0.);
    float r=length(p.xy);
    clear*=1.-smoothstep(13.41,14.15,r);
    // Only the segment of the retaining edge lit by the open sky
    // returns a glint. Its radius is found by the reflected beam.
    vec3 glint=vec3(0.);
    if(r>12.95&&r<14.11){
      vec3 side=normalize(vec3(p.xy,-r*.426));
      vec3 lit=surroundings(worldRay(side),4.56);
      float bright=smoothstep(.016,.083,luminance(lit));
      float edge=exp(-sq((r-13.782)/.136));
      glint=lit*(.27+1.72*bright)*edge*smoothstep(21.,84.,eyePoint.z);
    }
    return (externalReturn(p,d,mip)+glint)*clear;
  }

  vec3 reflection(vec3 p,vec3 v,vec3 n,float f2,float sk) {
    vec3 d=refract(v,n,1./f2);
    through(p,d,2.588824,22.98906,f2/sk);
    vec3 rear=meet(p,d,12.133216,-33.40408);
    vec3 ghost=insideReturn(p,reflect(d,rear),1.32,f2,sk);
    float cosine=dot(rear,d);
    float reverse=sqrt(max(.001,1.-sq(sk)*(1.-sq(cosine))));
    vec3 split=ghost*coating(reverse,86.)*vec3(4.1,3.8,3.22);
    d=refract(d,rear,sk);
    if(d.z>.05) {
      vec3 fieldLens=meet(p,d,13.330929,33.04213);
      float incidence=-dot(fieldLens,d);
      float aperture=1.-smoothstep(12.23,14.07,length(p.xy));
      d=reflect(d,fieldLens);
      if(d.z<-.04){
        vec3 back=meet(p,d,12.133216,-33.40408);
        d=refract(d,-back,1./sk);
        vec3 flare=insideReturn(p,d,.9,f2,sk);
        split+=flare*coating(incidence,123.)*aperture*vec3(2.75,5.53,4.7);
      }
    }
    return split;
  }
  vec3 glass(vec3 n,vec3 v,float ao) {
    vec2 xy=(st-.5)*vec2(28.2,-28.2);
    float r=length(xy);
    const float radius=139.6648;
    vec3 p=vec3(xy,radius-sqrt(radius*radius-r*r));
    vec3 d=localRay(-v);
    vec3 g=vec3(p.xy,p.z-radius)/radius;
    float cosTheta=-dot(g,d);
    vec3 incident=externalReturn(p,reflect(d,g),.238);
    vec3 energy=incident*coating(cosTheta,112.)*vec3(3.61,6.43,6.75);
    // An oblique glance splits the edges of the two reflected bundles.
    // No channel shift is applied to the middle of the image.
    energy+=vec3(reflection(p,d,g,1.61503,1.61727).r,
                 reflection(p,d,g,1.62408,1.62286).g,
                 reflection(p,d,g,1.63208,1.62756).b);
    float air=smoothstep(17.,61.,eyePoint.z);
    float edge=exp(-4.4*abs(r-13.89));
    float polish=.947+.088*value(xy*2.3)+.038*value(xy*64.);
    energy+=vec3(.00026,.00048,.00094)*(.016+.984*air)*(1.+3.75*edge);
    energy*=polish*(.73+.27*ao);
    return film(energy);
  }

  void main(){
    vec3 v=normalize(station-P);
    vec3 n=normalize(N);
    int m=material;
    float grain=seed(gl_FragCoord.xy)-.5;
    float circle=focusCircle(dot(P-station,forward));
    if(m==27){
      float f=clamp(dot(normalize(n),v),0.,1.);
      float edge=1.-smoothstep(.21,.57,abs(st.y-.477));
      float thread=.956+.044*sin(197.*st.y);
      float lampShade=mix(.581,1.,sqrt(f))*mix(.687,1.,edge)*thread;
      colour=vec4(vec3(1.,.202,.104)*lampShade,circle);
      return;
    }
    vec4 light=lightAccess;
    float red=redLight;
    if(m==21) {
      vec2 cell=(st+vec2(1.92,1.52))/vec2(4.48,3.84);
      vec2 a=min(cell,1.-cell);
      float edge=smoothstep(.0,.046,min(a.x,a.y));
      light=mix(light,texture(beachLight,cell),edge);
      red=mix(red,texture(footLight,cell).r,edge);
    }
    float ao=clamp(light.x*finishData.y,.036,1.);
    if(m==25) {
      colour=vec4(glass(n,v,ao)+grain*.006,circle);
      return;
    }
    vec4 sample0=pigment[m];
    vec3 base=sample0.rgb*finishData.x;
    float metal=sample0.w;
    vec2 finish=treatment[m];
    float rough=finish.x;
    vec2 mark=(P.xz+P.y*vec2(.733,-.493))*620.;
    float micro=value(mark*2.93+5.)-.5;
    float flake=value(mark)-.5;
    float resolved=1.-smoothstep(.48,1.9,max(length(dFdx(mark)),length(dFdy(mark))));
    float textureGrain=finish.y*(.51*flake+.41*micro)*resolved;
    base*=1.+textureGrain*.64;
    rough=clamp(rough+textureGrain*.43,.085,.952);
    // Powder coat, black rubber and polished shoulders roughen on
    // different scales. Sampling in object space keeps the grain fixed
    // while the observer passes the focuser.
    if(m<=9||m==13||m==24) {
      vec2 p=P.xz+P.y*vec2(.363,.593);
      vec2 h=p*181.3;
      float footprint=max(length(dFdx(h)),length(dFdy(h)));
      float close=1.-smoothstep(.16,.93,footprint);
      float scuff=value(h+.27)-.5;
      float middle=value(h*3.51+12.4)-.5;
      float tooth=value(h*11.5-19.3)-.5;
      float t=tooth*(1.-smoothstep(.031,.14,footprint));
      float nib=middle*(1.-smoothstep(.07,.42,footprint));
      float fading=value(h*.244+.5)-.5;
      float stamp=sat((value(h*1.74+.938)-.646)*5.3);
      float grain=close*scuff+.92*nib+1.44*t;
      float polish=(m==1?.75:m==8||m==13?1.1:.68);
      base*=1.+polish*(.111*fading+.139*grain);
      rough=clamp(rough+.021*fading+polish*(grain*.052+.024*stamp*close),.098,.873);
      if(m==1) {
        // The lacquer carries the rounded reflection of the snowline.
        vec2 brush=vec2(dot(P,vec3(-.32608537,.30167811,-.89591219)),
          dot(P,vec3(-.84063867,.34097945,.42078455)));
        float laminate=value(brush*vec2(42.,447.))-.5;
        n=normalize(n+vec3(nib+scuff*.38,nib+laminate*.66,t*.79)*.038*close);
        base*=1.+.087*laminate*close;
      } else {
        vec3 grainNormal=vec3(nib+.87*t,t+.82*scuff*close,scuff*close+nib*.79);
        n=normalize(n+grainNormal*(m==8?.086:.027));
      }
    }
    if (m==20||m==21) {
      vec2 bed=P.xz+vec2(.318,.921)*P.y;
      float low=value(bed*32.+n.xy*.65);
      float grains=value(bed*351.31);
      float veins=value(bed*151.+low*3.);
      float vein=1.-smoothstep(.0,.066,abs(veins-.58));
      float erosion=value(vec2(bed.y-.66*bed.x,bed.x*.072)*195.+grains*.188);
      base *= mix(vec3(.28,.309,.279),vec3(.368,.37,.435),low);
      if(m==20) {
        base*=mix(vec3(.8,.85,1.18),vec3(1.12,.95,.78),finishData.z);
        base*=.63+grains*.58+vein*.119+erosion*.25;
      } else {
        base*=.14+grains*.48+veins*.43;
      }
      vec3 chip = vec3(grains-.5,veins-.5,erosion-.5);
      n=normalize(n+chip*(m==20?.297:.817));
      rough=m==20?.489+.193*grains:.817;
      if(m==20) {
        float wet=1.-smoothstep(-.048,.034,P.y-.012*veins);
        rough=mix(rough,.201+.123*low,wet);
        base*=1.-.226*wet;
      }
    }
    if(m>=14&&m<=16) {
      // Fine graduations are printed on their own unrolled cylinders.
      float tick=texture(indexMark,vec2(fract(st.x*2.),1.-st.y)).g;
      base=mix(base,vec3(m==15?.448:.012),tick);
      metal=mix(metal,.17,tick);
    }
    if(m==24) {
      // Polar coordinates on the actual curved bezel. The gap between
      // the two face spanner notches sets the clocking of the engraving.
      vec2 face=(st-.5)*vec2(40.,-40.);
      float mm=length(face);
      float arc=atan(face.x,face.y)+.227;
      vec2 at=vec2(.5+arc*16.55/9.32,.5-(mm-16.55)/2.33);
      float ring=texture(focalMark,at).r;
      ring*=1.-smoothstep(.33,.49,abs(arc));
      float groove=sin(mm*143.)*exp(-sq(29.*fwidth(mm)));
      float radial=value(vec2(mm*43.,arc*5.4));
      vec2 p=face*24.;
      float tooth=value(p)*.63+value(p*3.73)*.37;
      base*=.89+.16*radial+.062*groove+.057*tooth;
      base=mix(base,vec3(.386,.38,.364)*(.83+.24*tooth),ring);
      rough=clamp(rough+.093*(tooth-.50)+.062*(radial-.52)+.027*groove,.22,.571);
      metal=mix(metal,.16,ring);
    }
    if(m==13){
      float face=sin(st.y*102.83);
      base*=.91+.119*face;
    }
    // Broad parts of the hemispherical sky used for the visibility bake.
    // No point light follows the visitor or casts an orange edge on steel.
    vec3 band=normalize(vec3(-.516,.354,-.791));
    vec3 snow=normalize(vec3(.588,.219,-.779));
    vec3 night=normalize(vec3(.073,1.,.012));
    bool plant=m==22||m==23;
    if(plant && dot(n,v)<0.) n=-n;
    float nv=max(.005,dot(n,v));
    vec3 r=reflect(-v,n);
    vec3 f0=mix(vec3(.035),base,metal);
    vec3 albedo=(1.-metal)*base;
    float skyLight=sat(.51+.49*n.y);
    vec3 illumination=mix(vec3(.0057,.0072,.011),vec3(.064,.088,.132),skyLight);
    vec3 radiance=albedo*illumination*ao;
    radiance+=direct(n,v,band,rough,.128,albedo,f0)*vec3(.136,.126,.149)*light.y;
    radiance+=direct(n,v,snow,rough,.202,albedo,f0)*vec3(.077,.114,.175)*light.z;
    radiance+=direct(n,v,night,rough,.337,albedo,f0)*vec3(.096,.125,.188)*light.w;
    vec3 F=f0+(max(vec3(1.-rough),f0)-f0)*vpow(1.-nv);
    vec3 spec=surroundings(r,log2(3.+rough*rough*266.));
    vec3 diffuse=mix(vec3(.0018,.0021,.0033),vec3(.034,.046,.084),sat(.5+r.y));
    float cover=ao*mix(.675,1.,light.w);
    radiance+=F*mix(spec,diffuse,rough*rough)*cover*(1.23-.69*rough);
    if(m==10||m==11||m==12)radiance+=spec*mix(vec3(.035,.155,.133),vec3(.16,.063,.18),1.-nv)*ao;
    if(m==20||m==21){
      radiance*=vec3(.44,.51,.609)*(.49+.51*ao);
      radiance+=vec3(.00028,.00045,.00071)*ao;
    }
    if(plant) {
      float backlit=pow(1.-abs(dot(n,v)),3.);
      radiance*=.79;
      radiance+=base*(.036+.13*backlit)*st.y*light.y;
      radiance+=vec3(.0029,.0022,.0018)*pow(st.y,3.)*ao;
    }
    // The hood cuts upward spill. Use finite-source visibility from
    // the same lamp and the same three-dimensional stones as the camera.
    vec3 delta=lamp-P;
    float r2=dot(delta,delta);
    vec3 toLamp=delta*inversesqrt(max(r2,.00001));
    float lobe=.12+.88*smoothstep(-.44,.167,toLamp.y);
    float falloff=lobe*(1.-smoothstep(.39,2.47,r2))/(r2+.0055);
    vec3 ruby=vec3(1.,.0092,.0023);
    float softLight=clamp(.044/sqrt(r2+.0011),.082,.58);
    vec3 redBRDF=direct(n,v,toLamp,rough,softLight,albedo,f0);
    radiance+=redBRDF*ruby*red*falloff*.108;
    // The face shades the whole eyecup at viewing distance.
    float shade=mix(.13,1.,smoothstep(20.,49.,eyePoint.z));
    vec3 rgb=film(radiance*1.652)*mix(1.,shade,smoothstep(.568,.81,progress));
    rgb+=vec3(.005,.008,.014)+grain*.0051;
    colour=vec4(rgb,circle);
  }`;

  function engraving() {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = 192;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '500 123px Arial, sans-serif';
    ctx.letterSpacing = '13px';
    ctx.fillText('25 mm', 384, 139);
    return c;
  }
  function indices() {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 154;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#d3dac9';
    ctx.textAlign = 'center';
    ctx.font = '38px Georgia,serif';
    for (let i = 0; i <= 90; i++) {
      const x = (i / 90) * c.width;
      const long = i % 5 === 0;
      const thick = long ? 4 : 2.2;
      ctx.fillRect(x - thick / 2, 2, thick, long ? 57 : 24);
      if (i % 10 === 0) ctx.fillText(String(i), x, 111);
    }
    return c;
  }
  function makeModel() {
    const m = new T.Model();
    if (T.reflector) T.reflector(m);
    if (T.stand) T.stand(m);
    if (T.shore) T.shore(m);
    if (T.details) T.details(m);
    return m.finish();
  }
  async function prepareModel() {
    const m = new T.Model();
    let since = performance.now();
    for (const name of ['reflector', 'stand', 'shore', 'details']) {
      if (T[name + 'Steps']) {
        for (const step of T[name + 'Steps'](m)) {
          if (performance.now() - since < 5) continue;
          await T.yieldFrame();
          since = performance.now();
        }
      } else if (T[name]) T[name](m);
    }
    await T.yieldFrame();
    return m.finish();
  }

  async function unpack(s) {
    const compressed =
      typeof Uint8Array.fromBase64 === 'function'
        ? Uint8Array.fromBase64(s)
        : Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
    const source = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(source).arrayBuffer());
  }
  async function shadows(count) {
    const data = T.shadows;
    if (!data || !window.DecompressionStream || data.count !== count) return null;
    try {
      // Planar, lower bandwidth data has the same physical channels
      // and vertex order as the full hemisphere bake.
      function channels(block) {
        if (!data.planar) return block;
        const packed = new Uint8Array(block.length);
        const n = block.length / 5;
        for (let c = 0; c < 5; c++) for (let i = 0; i < n; i++) packed[i * 5 + c] = block[c * n + i];
        return packed;
      }
      const [visibility, field] = (await Promise.all([unpack(data.access), unpack(data.shingle)])).map(
        channels
      );
      const w = data.w,
        h = data.h;
      if (visibility.length !== 5 * count || field.length !== 5 * w * h) return null;
      const ambient = new Uint8Array(w * h * 4),
        red = new Uint8Array(w * h);
      for (let i = 0; i < w * h; i++) {
        for (let k = 0; k < 4; k++) ambient[4 * i + k] = field[5 * i + k];
        red[i] = field[5 * i + 4];
      }
      return {
        visibility,
        ground: { bytes: ambient, width: w, height: h },
        lamp: { bytes: red, width: w, height: h, mono: true }
      };
    } catch {
      return null;
    }
  }

  T.fabricate = async ({ gl, plate, compile, use }) => {
    const shader = compile(vertex, fragment);
    const data = await prepareModel();
    await T.yieldFrame();
    const vao = gl.createVertexArray();
    const arrays = [];
    gl.bindVertexArray(vao);
    function buffer(type, values) {
      const b = gl.createBuffer();
      gl.bindBuffer(type, b);
      gl.bufferData(type, values, gl.STATIC_DRAW);
      arrays.push(b);
    }
    buffer(gl.ARRAY_BUFFER, data.vertices);
    let start = 0;
    for (const [i, k] of [3, 3, 2, 4].entries()) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, k, gl.FLOAT, false, data.stride * 4, start * 4);
      start += k;
    }
    buffer(gl.ELEMENT_ARRAY_BUFFER, data.indices);
    const cast = await shadows(data.vertices.length / data.stride);
    if (cast) {
      buffer(gl.ARRAY_BUFFER, cast.visibility);
      gl.enableVertexAttribArray(4);
      gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, true, 5, 0);
      gl.enableVertexAttribArray(5);
      gl.vertexAttribPointer(5, 1, gl.UNSIGNED_BYTE, true, 5, 4);
    } else {
      gl.disableVertexAttribArray(4);
      gl.vertexAttrib4f(4, 1, 1, 1, 1);
      gl.disableVertexAttribArray(5);
      gl.vertexAttrib1f(5, 0.622);
    }
    plate('beachLight', cast?.ground || { width: 1, height: 1, bytes: new Uint8Array([255, 255, 255, 255]) });
    plate('footLight', cast?.lamp || { width: 1, height: 1, mono: true, bytes: new Uint8Array([166]) });
    plate('indexMark', indices());
    plate('focalMark', engraving());
    await shader.ready;
    const u = shader.u;
    gl.useProgram(shader.program);
    gl.uniform4fv(u['pigment[0]'], pigment);
    gl.uniform2fv(u['treatment[0]'], finish);
    const amount = data.indices.length;
    T.report = {
      shadows: !!cast,
      parts: data.info,
      vertices: data.vertices.length / data.stride,
      triangles: amount / 3
    };
    // The camera eventually sees only the eyepiece. Bounds are computed
    // from the actual index order in short batches during initialisation.
    // A batch is omitted only when it is entirely outside a clip plane.
    const blocks = [];
    let budget = performance.now();
    for (let first = 0; first < amount; first += 12288) {
      const stop = Math.min(amount, first + 12288);
      let x0 = Infinity,
        y0 = Infinity,
        z0 = Infinity,
        x1 = -Infinity,
        y1 = -Infinity,
        z1 = -Infinity;
      for (let j = first; j < stop; j++) {
        const k = data.indices[j] * data.stride;
        const x = data.vertices[k],
          y = data.vertices[k + 1],
          z = data.vertices[k + 2];
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        z0 = Math.min(z0, z);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
        z1 = Math.max(z1, z);
      }
      blocks.push({ first, stop, x0, y0, z0, x1, y1, z1 });
      if (performance.now() - budget > 3) {
        await T.yieldFrame();
        budget = performance.now();
      }
    }
    function visible(box, m) {
      for (let i = 0; i < 3; i++)
        for (let sign = -1; sign <= 1; sign += 2) {
          const a = m[3] + sign * m[i],
            b = m[7] + sign * m[i + 4],
            c = m[11] + sign * m[i + 8],
            d = m[15] + sign * m[i + 12];
          if (
            a * (a < 0 ? box.x0 : box.x1) +
              b * (b < 0 ? box.y0 : box.y1) +
              c * (c < 0 ? box.z0 : box.z1) +
              d <
            -0.0001
          )
            return false;
        }
      return true;
    }
    function draw(cam) {
      use(shader, cam);
      gl.bindVertexArray(vao);
      let from = -1;
      for (const block of blocks) {
        if (visible(block, cam.VP)) {
          if (from < 0) from = block.first;
        } else if (from >= 0) {
          gl.drawElements(gl.TRIANGLES, block.first - from, gl.UNSIGNED_INT, from * 4);
          from = -1;
        }
      }
      if (from >= 0) gl.drawElements(gl.TRIANGLES, amount - from, gl.UNSIGNED_INT, from * 4);
    }

    function close() {
      shader.clear();
      for (const a of arrays) gl.deleteBuffer(a);
      gl.deleteVertexArray(vao);
    }
    return { draw, close };
  };
  T.form = makeModel;
})();
