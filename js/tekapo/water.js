/* High country, August. The angular panorama samples two existing plates:
   sky above the measured snowline, mountain faces below it. Lake fragments
   cast their own reflection rays against the same ridge. */
(() => {
  'use strict';
  const T = window.Tekapo;
  T.grain = `
  float seed(vec2 p) {
    vec3 h = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    h += dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
  }
  float value(vec2 p) {
    vec2 iv=floor(p), uv=fract(p);
    uv=uv*uv*(3.-2.*uv);
    return mix(mix(seed(iv),seed(iv+vec2(1,0)),uv.x),
      mix(seed(iv+vec2(0,1)),seed(iv+vec2(1.)),uv.x),uv.y);
  }
  float luminance(vec3 v) { return dot(v, vec3(.2126,.7152,.0722)); }
  `;
  T.viewSource = `
  uniform vec3 station,forward,east,zenith;
  uniform vec4 field;
  uniform vec2 viewport;
  uniform float eyeDistance,progress,portrait,dusk;
  uniform sampler2D stars,rangePlate,edgeOfSnow;
  uniform sampler2D nightDome,spurPlate,edgeOfSpur;
  const float PI=3.14159265359;
  // Signed defocus. When the observer moves inside the near point of the
  // eye, the metal goes soft. The collimated star field stays at infinity.
  float focusCircle(float z) {
    float pupil=mix(.00126,.00457,smoothstep(.12,.50,progress));
    pupil=mix(pupil,.00575,smoothstep(.59,.84,progress));
    float focus=1./max(.053,eyeDistance);
    focus*=smoothstep(.017,.069,eyeDistance);
    float blur=.5*pupil*(focus-1./max(.001,z))/field.w;
    return .5+clamp(blur/.093,-.5,.5);
  }
  vec3 sightline(vec2 uv){
    vec2 film=(uv-field.xy)*field.zw;
    return normalize(forward + east * film.x + zenith*film.y);
  }
  vec2 orientation(vec3 ray){
    return vec2(atan(ray.x,-ray.z),atan(ray.y,length(ray.xz)));
  }
  `;
  T.ranges = `
  float mountainU(float az) {
    return (az+.204)*.629+.495;
  }
  float highPoint(float u) {
    return (512.+textureLod(edgeOfSnow,vec2(u,.5),0.).r*255.)/1335.;
  }
  float waterline(float u) {
    return (815.35 - 31.47*u) / 1335.;
  }
  vec3 rayFrom(vec2 sphere) {
    return vec3(sin(sphere.x)*cos(sphere.y),sin(sphere.y),-cos(sphere.x)*cos(sphere.y));
  }
  // Wide photograph 02. A spherical plate fit to matched star centroids,
  // in pixels before normalisation. The fixed rotation aims the same line
  // as the tube at (1045.14,741.80) in the original 2000 by 1336 exposure.
  vec3 skyCoord(vec3 ray) {
    vec3 p=vec3(dot(ray,vec3(-.302106515,-.919304535,-.252211867)),
                dot(ray,vec3(-.924268378,.217707250,.313578570)),
                dot(ray,vec3(-.233365849,.327845582,-.915454890)));
    float distance=length(p.xy);
    float theta=min(1.21,atan(distance,p.z));
    vec2 xy=p.xy*(theta/max(.000001,distance));
    float r2=theta*theta;
    float k=1.+r2*(.34689065+r2*(-.01056915+.14893139*r2));
    const vec2 t=vec2(.000046063,-.000285942);
    vec2 q=xy*k+2.*dot(t,xy)*xy+t*r2;
    vec2 st=(vec2(1006.86219,671.94283)+vec2(808.11338,807.13397)*q)/vec2(2000.,1336.);
    return vec3(st,p.z);
  }
  vec3 air(vec2 sphere,float scatter) {
    float az=sphere.x, alt=sphere.y;
    vec3 coordinates=skyCoord(rayFrom(sphere));
    vec2 st=coordinates.xy;
    float fieldEdge=smoothstep(.0,.068,st.x)*(1.-smoothstep(.907,1.,st.x))*
                    smoothstep(.0,.154,st.y)*(1.-smoothstep(.722,.841,st.y))*
                    smoothstep(.501,.624,coordinates.z);
    vec2 border=clamp(st,vec2(.006),vec2(.994,.838));
    vec3 plate=textureLod(stars,border,scatter).rgb;
    vec3 glow=textureLod(stars,border,max(scatter,5.7)).rgb;
    vec3 difference=plate-glow;
    float y=luminance(glow);
    float cloud=smoothstep(.148,.45,y);
    float dark=smoothstep(.235,.74,st.y);
    // The plate has warm skyglow along its original low-altitude edge.
    // Leave the residual starlight in its celestial coordinates and light
    // the horizon from its new altitude in the scene.
    vec3 veil=vec3(.046,.047,.043)*dark;
    veil+=vec3(.102,.081,.063)*smoothstep(.344,.81,st.y)*smoothstep(.559,.805,st.x);
    vec3 residual=max(vec3(.0),glow-veil);
    vec3 gas=mix(vec3(.66,.82,1.081),vec3(1.126,1.027,.997),cloud);
    vec3 colour=residual*gas;
    colour+=difference*mix(vec3(.85,1.02,1.148),vec3(1.24,1.146,1.135),cloud);
    colour+=max(difference,vec3(.0))*.22;
    float skyline=exp(-5.05*max(0.,alt));
    float west=exp(-1.59*(az+.512)*(az+.512));
    vec3 clearAir=mix(vec3(.015,.031,.07),vec3(.053,.081,.132),skyline);
    // Directions outside the camera's plate continue on the same sky.
    vec2 ext=vec2(az*(.5/PI)+.5,max(alt,.0)*(2./PI));
    float density=log2(float(textureSize(nightDome,0).x)/4096.);
    vec3 faint=textureLod(nightDome,ext,max(0.,scatter+density)).rgb;
    vec3 farGlow=textureLod(nightDome,ext,max(5.,scatter)+density).rgb;
    vec3 darkSky=clearAir+farGlow*1.064+max(faint-farGlow,-.04)*1.497;
    // A measured stellar core tightens only a peak already present on
    // the long exposure. The broad glow stays on the original plate.
    float detected=smoothstep(.017,.159,luminance(difference));
    vec3 core=max(faint-farGlow,.0)*detected;
    colour+=.634*core;
    colour=mix(darkSky,max(colour,.0),fieldEdge);
    colour+=vec3(.019,.033,.055)+(.65+.35*west)*skyline*vec3(.027,.021,.016);
    vec3 horizon=mix(vec3(.169,.241,.327),vec3(.484,.398,.352),west*skyline);
    float haze=skyline*(.607+.192*west);
    float extinction=1.-exp(-.069*max(0.,1./max(sin(alt),.056)-2.2));
    colour=mix(colour,horizon,haze+.48*extinction*(1.-haze));
    float star=smoothstep(.071,.483,luminance(difference));
    // Let the Milky Way keep a readable core above a much darker lake.
    float mesopic=.766-.091*cloud+.148*star+.062*portrait*cloud;
    vec3 night=mix(vec3(luminance(colour)),colour,.639+star*.24);
    return max(vec3(.008),night*vec3(.91,.995,1.071)*mesopic);
  }
  vec3 beyond(vec2 sphere, float soft) {
    float u=mountainU(sphere.x);
    float folded=clamp(u,.002,.998);
    float az=sphere.x, alt=sphere.y;
    float aa=max(.000573,field.w/viewport.y*.71)+soft*soft*.000127;
    float bank=waterline(folded);
    float ridge=highPoint(folded);
    float h1=(bank-ridge)/1.035;
    float x2=clamp(.052+.559*(az-.357),.001,.998);
    float line2=(757.-26.*x2)/1335.;
    float ridge2=(464.+textureLod(edgeOfSpur,vec2(x2,.5),0.).r*255.)/1335.;
    float h2=(line2-ridge2)*.864;
    h2*=smoothstep(.267,.478,az);
    float spur=value(vec2(az*90.,3.5))+.39*value(vec2(az*331.,5.45))-.751;
    h1*=1.-smoothstep(.462,.746,az+spur*.019);
    float above=alt-max(h1,h2);
    vec3 sky=air(sphere,soft);
    if(above>aa)return sky;
    // The dark promontory overlaps a second snowy ridge. The reflection
    // in the lake has the same two skylines and bearings.
    vec3 rock=vec3(.046,.073,.118);
    float skyMask=smoothstep(-aa,aa,above);
    if(h2>alt-aa){
      float v=max(ridge2+.00089,min(line2-.0029,line2-alt/.864));
      vec3 raw=textureLod(spurPlate,vec2(x2,v),soft).rgb;
      float shape=pow(clamp((luminance(raw)-.096)*1.17,.001,1.),2.27);
      float haze=.043+.107*exp(-11.*alt);
      rock=vec3(.29,.45,.689)*haze+shape*vec3(.145,.197,.269);
      rock=mix(rock,vec3(.105,.137,.215),smoothstep(.516,.611,x2)*.49);
    }
    if(h1>alt-aa){
      float v=clamp(bank-alt*1.035,ridge+.00082,bank-.00157);
      vec3 original=textureLod(rangePlate,vec2(folded,v),soft).rgb;
      float snow=smoothstep(.253,.682,luminance(original));
      float high=max(original.r-original.b,0.);
      vec3 skyFill=vec3(.314,.388,.504);
      vec3 closeRock=vec3(.016,.026,.046)+original*skyFill;
      closeRock+=snow*vec3(.044,.072,.093);
      closeRock+=vec3(.176,.063,.042)*high;
      float near=pow(1.-smoothstep(.006,.321,min(folded,1.-folded)),2.);
      vec3 haze=mix(vec3(.108,.154,.205),vec3(.222,.206,.236),
         exp(-3.55*(az+.561)*(az+.561)));
      float fog=exp(-max(.0,alt)*13.27)*(1.-near)*.431;
      closeRock=mix(closeRock,haze,fog);
      closeRock*=1.-.36*(1.-smoothstep(.016,.143,folded));
      float rim=1.-smoothstep(.409,.632,az+.037*spur);
      closeRock=mix(vec3(.025,.049,.083),closeRock,rim);
      rock=mix(rock,closeRock,smoothstep(-aa,aa,h1-alt)*smoothstep(.0001,.0021,h1));
    }
    return mix(rock,sky,skyMask);
  }
  `;
  // Resolve the environment seen by the instrument through a full 360°.
  // The lens sees the hills over the observer's shoulder, often outside
  // the lake photograph. Use the same celestial sphere above that shore.
  T.panorama = `#version 300 es
  precision highp float;
  in vec2 uv;
  out vec4 skyLight;
  ${T.viewSource}
  ${T.grain}
  ${T.ranges}
  void main() {
    vec2 bearing=vec2((uv.x-.5)*2.*PI,(uv.y-.5)*PI);
    vec3 ray=rayFrom(bearing);
    float a=bearing.x,h=abs(bearing.y);
    vec2 upper=vec2(a,h);
    vec3 lakeView=beyond(upper,.34);
    float frontArc=smoothstep(-1.18,-.793,a)*(1.-smoothstep(1.51,1.956,a));
    vec2 point=vec2(ray.x,ray.z);
    float folds=.032*(value(point*4.)-.5)+.054*(value(point*14.)-.5)
      +.015*(value(point*46.)-.5);
    float hills=.099+.041*sin(a*5.+.82)+.026*sin(a*9.1+.63)+folds;
    float clearing=smoothstep(-.013,.013,h-hills);
    vec3 shadow=mix(vec3(.021,.031,.045),vec3(.102,.138,.176),clamp(9.1*h,.0,1.));
    vec3 high=mix(shadow,air(upper,.96),clearing);
    vec3 hemisphere=mix(high,lakeView,frontArc);
    float snow=exp(-pow(abs(h-.158)/.158,2.));
    float tint=exp(-2.3*(a+.44)*(a+.44));
    hemisphere+=vec3(.022,.035,.053)+snow*mix(vec3(.031,.072,.12),vec3(.122,.089,.069),tint);
    float water=smoothstep(-.48,.452,-ray.z)*exp(-2.84*h);
    vec3 earth=mix(vec3(.017,.021,.027),vec3(.036,.052,.075),
      value(point*32.+ray.y*11.));
    vec3 lower=mix(earth,hemisphere,water*.75);
    vec3 c=mix(lower,hemisphere,smoothstep(-.01,.025,ray.y));
    skyLight=vec4(c,1.);
  }
  `;
  T.landProgram = `#version 300 es
  precision highp float;
  in vec2 uv;
  out vec4 colour;
  ${T.viewSource}
  ${T.grain}
  ${T.ranges}
  // Local slopes, in metres on the lake. The short ripples in the lee
  // of the bank disappear first in the oblique viewing footprint.
  vec2 lobe(vec2 p,vec2 axis,float k,float phase,float width) {
    vec2 off=vec2(-axis.y,axis.x);
    float shift=dot(p,off)*k;
    float u=dot(p,axis)*k;
    float warp=.47*sin(.083*shift+.104*u+phase);
    float side=.17*sin(.22*shift-.076*u+1.71*phase);
    float shape=sin(u+warp+phase)+.41*sin(1.64*u-.196*shift-phase)
                             +.28*cos(1.317*u+.093*shift+1.14*phase);
    return (axis+off*side)*shape*(1.-smoothstep(.89,3.1,k*width));
  }
  vec3 water(vec3 ray,vec2 bearing,float soft) {
    float dist=(station.y+.079)/max(-ray.y,.00005);
    float tie=field.w*dist/viewport.y;
    float width=tie*mix(1.,1./max(-ray.y,.034),.57);
    vec2 p=station.xz+dist*ray.xz;
    float gust=value(p*vec2(.134,.808));
    float ripple=value(p*vec2(.547,2.66)+19.31);
    vec2 swell=vec2(.0);
    swell+=lobe(p,vec2(.525,.851),7.85,.941,width)*.00094;
    swell+=lobe(p,vec2(-.132,.991),14.26,4.63,width)*.00109;
    swell+=lobe(p,vec2(.357,.934),25.83,6.47,width)*.00156;
    swell+=lobe(p,vec2(.737,.676),34.76,3.04,width)*.00148;
    swell+=lobe(p,vec2(-.325,.946),64.09,8.681,width)*.00205;
    swell+=lobe(p,vec2(.418,.908),98.57,3.191,width)*.00152;
    swell+=lobe(p,vec2(.249,.969),194.3,.883,width)*.00183;
    float level=.345+1.238*gust+.726*ripple;
    vec2 micro=vec2(value(p*27.62),value(p*33.14+.351))-.5;
    vec2 capillary=vec2(value(p*vec2(35.,126.)),value(p*vec2(48.,96.)))-.5;
    swell+=micro*.0046*(1.-smoothstep(.018,.06,width));
    swell+=capillary*.0068*(1.-smoothstep(.006,.016,width));
    swell*=level;
    float waterDepth=1.-exp(-13.*abs(ray.y));
    vec3 normal=normalize(vec3(swell.x,1.,swell.y));
    vec3 mirror=reflect(ray,normal);
    vec2 m=orientation(mirror);
    m.y=abs(m.y);
    float blur=.53+.87*gust+.91*waterDepth+.93*smoothstep(.024,.074,width);
    vec3 reflected=beyond(m,max(soft,blur));
    float s=smoothstep(.012,.163,-ray.y);
    float fresnel=.13+.813*pow(1.-min(1.,abs(dot(ray,normal))),6.88);
    vec3 base=mix(vec3(.021,.039,.066),vec3(.044,.068,.101),ripple*.69+.31*gust);
    float window=smoothstep(-.4,.45,-ray.z);
    base*=.681+.319*window;
    return mix(base,reflected,fresnel*(.953+.091*gust))+
        vec3(.008,.011,.014)*(swell.x*30.+swell.y*36.)*s;
  }
  void main() {
    vec3 ray=sightline(uv);
    vec2 line=orientation(ray);
    float pitch=line.y;
    float soft=clamp(log2(max(1.,.773/eyeDistance))*1.92,0.,5.6);
    vec3 c=pitch>=.00025?beyond(line,soft):water(ray,line,soft);
    vec2 d=(uv-.5)*vec2(1.1,1.);
    c*=1.03-.36*dot(d,d);
    float film=seed(gl_FragCoord.xy)-.5;
    c+=film*.0066;
    colour=vec4(max(c,0.),dusk>0.0?0.:focusCircle(1.e4));
  }
  `;
})();
