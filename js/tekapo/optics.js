/* water.js */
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
;
/* optic.js */
/* Reverse tracing from a finite eye into a Newtonian reflector.
   The coordinate system below has its vertex on the outside of the glass,
   +Z toward the diagonal. Length inside the optical program is millimetres.
   The celestial field has its own angular coordinates. Moving the eye
   intercepts different pencils of light without scaling those coordinates. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const { optical, atlas } = T.rig;
  const numbers = (a) => a.map((v) => v.toFixed(10)).join(',');
  T.refraction = `
    const vec3 horizontal = vec3(${numbers(optical[0])});
    const vec3 vertical   = vec3(${numbers(optical[1])});
    const vec3 eyeline    = vec3(${numbers(optical[2])});
    const mat2 chart      = mat2(${numbers(atlas)});

    // Keep the smaller root of the spherical intersection. Starting on
    // the vertex plane avoids cancellation on nearly plane surfaces.
    vec3 meet(inout vec3 p, vec3 v, float z, float radius){
      vec2 q=v.xy/v.z;
      vec2 m=p.xy+q*(z-p.z);
      float r2=dot(m,m);
      float b=radius-dot(q,m);
      float disc=max(1.e-6,b*b-r2*(1.+dot(q,q)));
      float dz=r2/(b+sign(radius)*sqrt(disc));
      p=vec3(m+dz*q,z+dz);
      return vec3(p.xy,dz-radius)/radius;
    }
    void through(inout vec3 p,inout vec3 v,float z,float radius,float ratio) {
      vec3 n=meet(p,v,z,radius);
      v=refract(v,n,ratio);
    }
    vec3 localRay(vec3 d) {
      return vec3(dot(d,horizontal),dot(d,vertical),-dot(d,eyeline));
    }
    vec3 worldRay(vec3 d) {
      return horizontal*d.x+vertical*d.y-eyeline*d.z;
    }
  `;
  T.optics = `
    ${T.refraction}
    uniform sampler2D cluster;
    uniform vec3 eyePoint;
    const float designPlane=15.135591;
    const float mirrorFocus=697.50;
    const float stopRadius=10.528;
    const float observer=2.89;
    const float angularWidth=0.03588782;

    // The illuminated footprint of the primary on the eye. The annular
    // pupil contains the real central shadow of the Newtonian diagonal.
    // The returned moment locates the centroid of the admitted bundle.
    vec2 overlap(float r, float d){
      float R=observer, a=R*R, b=r*r;
      if(d>=R+r)return vec2(0.);
      if(d<=abs(R-r)+.00001) return vec2(min(a,b),a<b?a:0.);
      float x=(d*d+b-a)*.5/d;
      float h=sqrt(max(.0,b-x*x));
      float y=d-x;
      float first=b*acos(clamp(x/r,-1.,1.))-x*h;
      float second=a*acos(clamp(y/R,-1.,1.))-y*h;
      return vec2(first+second,second)/PI;
    }

    // Two achromats, flint / crown / air / crown / flint. Both refraction
    // and clipping are evaluated at each of the C, e and F wavelengths.
    // The output is a direction on the sky and a signed stop clearance.
    vec3 path(vec2 angle,vec2 centre,float f2,float sk){
      vec3 p=vec3(centre+angle*designPlane,0.);
      vec3 v=normalize(vec3(angle,1.));
      through(p,v, .000000,139.66480,1./f2);
      through(p,v,2.588824, 22.98906,f2/sk);
      through(p,v,12.133216,-33.40408,sk);
      through(p,v,13.330929, 33.04213,1./sk);
      through(p,v,22.743815,-23.65144,sk/f2);
      through(p,v,25.200183,844.02114,f2);

      // Unfold at the flat diagonal, then intersect z=F-r²/(4F)
      // with the ray, measuring z from the prime image.
      vec2 slope=v.xy/v.z;
      vec2 spot=p.xy+slope*(41.277859-p.z);
      float F=mirrorFocus;
      float q=dot(slope,slope);
      float b=dot(spot,slope)+2.*F;
      float c=dot(spot,spot)-4.*F*F;
      float dz=-c/(b+sqrt(max(1.,b*b-q*c)));
      vec2 primary=spot+dz*slope;
      vec3 direction=reflect(v,normalize(vec3(-primary,-2.*F)));
      vec2 st=chart*(direction.xy/(-direction.z));
      return vec3(.5+st/angularWidth,stopRadius-length(spot));
    }
    // A photographic plate sits at the same focus as the celestial
    // image. Undo the rotation of the Newtonian diagonal so each print
    // retains its authored orientation, including asymmetrical horizons.
    vec3 filmLight(sampler2D slide,vec4 rect,vec2 offset,float footprint,float scatter){
      vec2 sampleAt=rect.xy+offset*rect.zw;
      vec2 edge=min(sampleAt,1.-sampleAt);
      vec2 size=vec2(textureSize(slide,0))*rect.zw;
      float aperture=smoothstep(.0,.004,min(edge.x,edge.y));
      float mip=log2(max(1.,max(size.x,size.y)*footprint/.9326153));
      vec3 original=textureLod(slide,sampleAt,max(.0,mip-.36+scatter)).rgb;
      if(rect.w<=1.001)return original*aperture;
      // The three galaxies occupy a wider angle than the plate's height.
      // Let the photographic sky fall away softly outside the exposed area.
      float margin=1.-smoothstep(.0,.087,edge.y);
      vec2 trim=clamp(sampleAt,vec2(.034),vec2(.966));
      vec3 dim=textureLod(slide,trim,5.69).rgb;
      float fade=.688*smoothstep(-.169,.046,edge.y);
      return mix(original,dim*fade,margin);
    }
    vec3 lightThrough(vec2 xy) {
      if(eyePoint.z<8. || eyePoint.z>419.)return vec3(0.);
      vec3 view=localRay(sightline(xy));
      if(view.z<.88)return vec3(0.);
      vec2 angle=view.xy/view.z;
      float u=dot(angle,angle);
      if(u>.254)return vec3(0.);

      // Meridional limits obtained by tracing the edges of the two
      // mirrors back to the design plane. The pupil is not quite flat.
      float axial=3.65046+u*(-16.49885+u*(11.41862-5.93902*u));
      float radius=3.32534+u*(-.67571+u*(.36466-.70618*u));
      float obstruction=1.21071+u*(-.25869+u*(.13496-.25578*u));
      vec2 centre=angle*axial;
      vec2 shift=eyePoint.xy+angle*(eyePoint.z-designPlane)-centre;
      float d=length(shift);
      if(d>=observer+radius)return vec3(0.);
      vec2 pupil=overlap(radius,d)-overlap(obstruction,d);
      if(pupil.x<.00007)return vec3(0.);
      float throughput=clamp(pupil.x/(observer*observer-1.466),0.,1.06);
      // Integrate around the barycentre of the piece of the annulus
      // that can actually reach the eye. At a grazing position, this is
      // not the ray through the geometrical centre of the lens.
      vec2 accepted=centre+shift*clamp(pupil.y/pupil.x,0.,.995);
      vec3 red=path(angle,accepted,1.61503,1.61727);
      vec3 green=path(angle,accepted,1.62408,1.62286);
      vec3 blue=path(angle,accepted,1.63208,1.62756);
      float focus=smoothstep(32.,155.,eyePoint.z);
      float footprint=field.w/viewport.y;
      float softness=max(.023,footprint*14.5)+.018*u+.102*focus;
      vec3 edge=smoothstep(vec3(-softness),vec3(softness),vec3(red.z,green.z,blue.z));
      if(dot(edge,edge)<.00001)return vec3(0.);
      float pixels=max(1.,footprint*float(textureSize(cluster,0).x)*(25.2/mirrorFocus)/angularWidth);
      float off=clamp(d/(observer+radius),0.,1.);
      float aberration=.12+.43*pow(u*4.61,2.)+.315*off;
      float level=clamp(log2(pixels)+aberration+focus*2.31-.49,0.,6.);
      // Both light sources share the same field stop and pupil. The
      // residual field curvature and uneven illumination come from the
      // moving eye, so no graphic ring is needed around a photograph.
      vec3 plateLight=vec3(0.);
      if(archive.x>.0001){
        vec2 sensor=-transpose(chart)*(green.xy-.5)*1.1902;
        vec2 tangent=angle/.9326153;
        vec2 here=mix(tangent,sensor,.236);
        here.y=-here.y;
        float scatter=.10*u+.31*off+archive.z*2.33;
        vec3 plate=filmLight(imageA,imageARect,here,footprint,scatter);
        if(archive.y>.0001) {
          vec3 incoming=filmLight(imageB,imageBRect,here,footprint,scatter);
          plate=mix(plate,incoming,archive.y);
        }
        // Fade only the outer few percent of the field. With an offset
        // eye a crescent of shade crosses the print before its near edge.
        float outer=smoothstep(.160,.221,u);
        float radiusFalloff=1.-.124*outer;
        float admitted=clamp(throughput/.984,0.,1.);
        plateLight=plate*sqrt(edge)*pow(admitted,.588)*radiusFalloff;
        plateLight*=1.-.072*archive.z;
        if(archive.x>.99999)return plateLight;
      }
      // A fixed angular source, integrated by the changing pupil. The
      // broad component is the unfocused skirt of each stellar point.
      vec3 src=vec3(textureLod(cluster,red.xy,level).r,
                    textureLod(cluster,green.xy,level).g,
                    textureLod(cluster,blue.xy,level).b);
      vec3 halo=textureLod(cluster,green.xy,max(1.8+log2(float(textureSize(cluster,0).x)/2592.),level+1.16)).rgb;
      vec3 scene=18.*pow(max(src,.0),vec3(2.8));
      scene+=2.75*pow(max(halo,.0),vec3(2.8));
      vec3 exposure=scene*vec3(.81,1.,1.259)*3.69;
      exposure+=vec3(.00172,.00267,.00522);
      // Off-axis surface loss and extinction in the converging beam.
      exposure*=throughput*edge*(1.-.88*u);
      vec3 signal=1.-exp(-exposure);
      signal*=mix(vec3(.423,.55,.74),vec3(1.),smoothstep(.0,.246,signal.g));
      vec3 visual=sqrt(max(signal,.0))*smoothstep(0.,.009,throughput)*
        (1.-smoothstep(266.,419.,eyePoint.z));
      return mix(visual,plateLight,archive.x);
    }
  `;
})();
;
/* solids.js */
/* A small set of solid modelling tools for the Lake Tekapo instrument.
   Rotational parts are profiles in axial distance/radius, in metres.
   Bevels have real cross sections so the rim light survives a moving view. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const { PI, min, max, sin, cos, hypot } = Math;
  const { tau, clamp, sub, scale, move, dot, unit, basis, offset, between, xAxis, yAxis, zAxis } = T.math;
  const paints = {
    black: 0,
    enamel: 1,
    charcoal: 2,
    steel: 3,
    chrome: 4,
    brass: 5,
    copper: 6,
    nickel: 7,
    rubber: 8,
    felt: 9,
    glass: 10,
    mirror: 11,
    coating: 12,
    ribbed: 13,
    silverScale: 14,
    darkScale: 15,
    vernier: 16,
    cap: 17,
    core: 18,
    amber: 19,
    rock: 20,
    soil: 21,
    grass: 22,
    dry: 23,
    retainer: 24,
    optics: 25,
    silverRing: 26,
    ruby: 27
  };
  T.paints = paints;
  const xyz = [xAxis, yAxis, zAxis];
  const stride = 12;
  class Model {
    constructor() {
      this.data = [];
      this.triangles = [];
      this.pieces = [];
      this.variation = 0;
      this.gain = 1;
      this.a = 1;
      this.objects = {};
    }
    start(name) {
      this.pieces.push([name, this.count, this.triangles.length]);
    }
    finish() {
      const info = {};
      for (let i = 0; i < this.pieces.length; i++) {
        const [name, v, t] = this.pieces[i];
        const [, v1, t1] = this.pieces[i + 1] || ['', this.count, this.triangles.length];
        info[name] = [v1 - v, (t1 - t) / 3];
      }
      return {
        vertices: new Float32Array(this.data),
        indices: new Uint32Array(this.triangles),
        stride,
        info
      };
    }
    get count() {
      return this.data.length / stride;
    }
    tint(v, make) {
      const k = this.gain;
      this.gain = v;
      make();
      this.gain = k;
    }
    vertex(p, n, u, v, paint, grain = 0, ao = 1, tag = 0) {
      const index = this.count;
      this.data.push(p[0], p[1], p[2], n[0], n[1], n[2], u, v, paint, this.gain, ao * this.a, tag + grain);
      return index;
    }
    tri(a, b, c) {
      this.triangles.push(a, b, c);
    }
    quad(a, b, c, d) {
      this.triangles.push(a, b, c, a, c, d);
    }
    join(a, b, count, ccw = true) {
      for (let k = 0; k < count; k++) {
        if (ccw) this.triangles.push(a + k, a + k + 1, b + k + 1, a + k, b + k + 1, b + k);
        else this.triangles.push(a + k, b + k + 1, a + k + 1, a + k, b + k, b + k + 1);
      }
    }
    turn(center, axis, profile, paint, n = 48, o = {}) {
      // Long tube walls need samples along their length for the cast
      // shadows of the retaining bands, shoes and focus mechanism.
      const spacing = o.spacing || 0.032;
      const rows = [];
      for (let k = 0; k < profile.length - 1; k++) {
        const p = profile[k],
          q = profile[k + 1];
        rows.push(p);
        if (Math.abs(p[1] - q[1]) > 0.012 || p[1] < 0.009) continue;
        const splits = Math.ceil(Math.abs(p[0] - q[0]) / spacing);
        for (let i = 1; i < splits; i++) {
          const u = i / splits;
          rows.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2], p[3]]);
        }
      }
      rows.push(profile.at(-1));
      profile = rows;
      const [e, f, z] = basis(axis, o.x);
      const full = profile.length;
      const a0 = o.from || 0,
        span = (o.to ?? tau) - a0;
      const low = o.low ?? min(...profile.map((v) => v[0]));
      const high = o.high ?? max(...profile.map((v) => v[0]));
      const normals = [];
      const angles = [];
      const walls = full - 1;
      const closed = hypot(profile[0][0] - profile[walls][0], profile[0][1] - profile[walls][1]) < 1e-8;
      for (let k = 0; k < walls; k++) {
        const dz = profile[k + 1][0] - profile[k][0];
        const dr = profile[k + 1][1] - profile[k][1];
        const length = hypot(dz, dr) || 1;
        normals.push([dz / length, -dr / length]);
      }
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const a = a0 + span * u;
        const normal = move(scale(e, cos(a)), f, sin(a));
        const tangent = move(scale(f, cos(a)), e, -sin(a));
        const phase = a * (o.ribs || 1);
        angles.push([u, normal, tangent, cos(phase), sin(phase)]);
      }
      const smooth = (a, b) => {
        if (!a || !b || o.hard || a[0] * b[0] + a[1] * b[1] < (o.smooth ?? 0.736)) return null;
        const r = a[0] + b[0],
          s = a[1] + b[1],
          l = hypot(r, s) || 1;
        return [r / l, s / l];
      };
      const ring = (row, norm, mat) => {
        const [d, r] = profile[row];
        const pos = move(center, z, d);
        const first = this.count,
          step = o.depth || 0;
        for (let i = 0; i <= n; i++) {
          const [u, radial, tangent, wave, slope] = angles[i];
          const groove = step * clamp((r - (o.bore || 0)) / 0.0008);
          const size = r + groove * wave;
          const p = move(pos, radial, size);
          let normal = move(scale(radial, norm[0]), z, norm[1]);
          if (groove && norm[0])
            normal = unit(move(normal, tangent, (norm[0] * slope * groove * o.ribs) / max(size, 0.0001)));
          if (o.facet) {
            const j = clamp((i === n ? n - 1 : i) + 0.5, 0, n);
            const a = a0 + (span * j) / n;
            normal = move(move(scale(z, norm[1]), e, cos(a) * norm[0]), f, sin(a) * norm[0]);
          }
          const [x, y] = o.planar
            ? [0.5 + (dot(radial, e) * size) / o.planar, 0.5 - (dot(radial, f) * size) / o.planar]
            : [u, (d - low) / max(0.0000001, high - low)];
          this.vertex(p, normal, x, y, mat, 0, profile[row][3] ?? 1, o.tag || 0);
        }
        return first;
      };
      let previous = null,
        oldPaint = -1;
      for (let k = 0; k < walls; k++) {
        const curr = profile[k][2] ?? paint;
        const raw = normals[k];
        const a = smooth(normals[k - 1] || (closed ? normals.at(-1) : null), raw);
        const b = smooth(raw, normals[k + 1] || (closed ? normals[0] : null));
        const lower = k && a && oldPaint === curr ? previous : ring(k, a || raw, curr);
        const upper = ring(k + 1, b || raw, curr);
        this.join(lower, upper, n);
        previous = upper;
        oldPaint = curr;
      }
    }
    // Round the two shoulders of a turned cylinder or through-bored collar.
    sleeve(o, z, lo, hi, r, paint, n = 40, bevel = 0, bore = 0, settings = {}) {
      const b = min(bevel, (hi - lo) * 0.45, (r - bore) * 0.44);
      const b2 = min(b, bore * 0.35);
      const cuts = settings.rounding || 2;
      const profile = [];
      const arc = (y, x, b, start) => {
        for (let i = 0; i <= cuts; i++) {
          const a = start + (PI * 0.5 * i) / cuts;
          profile.push([y + b * sin(a), x + b * cos(a)]);
        }
      };
      if (bore > 0) {
        if (b2) arc(lo + b2, bore + b2, b2, -PI);
        else profile.push([lo, bore]);
      } else profile.push([lo, 0]);
      if (b) {
        arc(lo + b, r - b, b, -PI * 0.5);
        arc(hi - b, r - b, b, 0);
      } else profile.push([lo, r], [hi, r]);
      if (b2) arc(hi - b2, bore + b2, b2, PI * 0.5);
      else profile.push([hi, bore]);
      if (bore) profile.push(profile[0]);
      this.turn(o, z, profile, paint, n, settings);
    }
    rod(a, b, r, paint, n = 24, edge = 0, settings = {}) {
      const delta = sub(b, a);
      this.sleeve(a, unit(delta), 0, hypot(...delta), r, paint, n, edge, 0, settings);
    }
    // A rounded cuboid. Sample its actual quarter cylinders and bevel
    // octants on both sides of every tangent line, keeping the flats planar.
    box(center, dimensions, paint, round = 0, axes = xyz, order = 2) {
      const half = dimensions.map((v) => v * 0.5);
      const r = min(0.91 * min(...half), round);
      const inside = half.map((v) => v - r);
      const ticks = half.map((v) => {
        if (!r) return [-v, v];
        const side = [];
        for (let i = 0; i <= order; i++) side.push(v - r + r * Math.tan(((i / order) * PI) / 4));
        return [...side.map((x) => -x).reverse(), ...side];
      });
      for (let face = 0; face < 3; face++) {
        const a = (face + 1) % 3,
          b = (face + 2) % 3;
        const nu = ticks[a].length;
        for (let s of [-1, 1]) {
          for (let j = 0; j < ticks[b].length; j++) {
            const start = this.count;
            for (let i = 0; i < nu; i++) {
              const p = [];
              p[face] = s * half[face];
              p[a] = ticks[a][i];
              p[b] = ticks[b][j];
              const core = p.map((x, k) => clamp(x, -inside[k], inside[k]));
              const d = r ? unit(sub(p, core)) : scale(xyz[face], s);
              const point = offset(center, axes, ...move(core, d, r));
              const normal = offset([0, 0, 0], axes, ...d);
              this.vertex(point, normal, 0.5 + p[a] / dimensions[a], 0.5 + p[b] / dimensions[b], paint);
            }
            if (j) this.join(start - nu, start, nu - 1, s > 0);
          }
        }
      }
    }
    beam(a, b, x, y, paint, edge = 0, hint) {
      const dir = sub(b, a);
      this.box(between(a, b, 0.5), [x, y, hypot(...dir)], paint, edge, basis(dir, hint));
    }
    torus(o, z, rad, r, paint, n = 64, k = 8, hint) {
      const profile = [];
      for (let j = 0; j <= k; j++) profile.push([r * sin((tau * j) / k), rad + r * cos((tau * j) / k)]);
      this.turn(o, z, profile, paint, n, { x: hint, smooth: 0.32 });
    }
    // A parallel-transport frame keeps the relief continuous around bends.
    flex(path, r, paint, n = 10) {
      let e = null;
      for (let i = 0; i < path.length; i++) {
        const p = path[i];
        const axis = unit(sub(path[min(i + 1, path.length - 1)], path[max(0, i - 1)]));
        const [x, y] = basis(axis, e);
        e = x;
        const base = this.count;
        for (let k = 0; k <= n; k++) {
          const rad = move(scale(x, cos((tau * k) / n)), y, sin((tau * k) / n));
          const radius = typeof r === 'number' ? r : r(i / (path.length - 1));
          this.vertex(move(p, rad, radius), rad, k / n, i / (path.length - 1), paint);
        }
        if (i) this.join(base - n - 1, base, n);
      }
    }
    cord(a, b, c, d, r, paint, m = 16, n = 10) {
      const path = [];
      for (let i = 0; i <= m; i++) {
        const t = i / m;
        const u = between(a, b, t),
          v = between(b, c, t),
          w = between(c, d, t);
        path.push(between(between(u, v, t), between(v, w, t), t));
      }
      this.flex(path, r, paint, n);
    }
    // Recessed machine screw with washer and hexagonal key socket.
    screw(o, z, r, paint = paints.nickel, washer = true, n = 14) {
      const { steel, felt } = paints;
      const a = washer ? 0.19 * r : 0;
      if (washer) this.sleeve(o, z, -0.1 * r, a, r * 1.26, steel, n, 0.041 * r);
      const t = a + 0.597 * r;
      this.turn(
        o,
        z,
        [
          [a, 0.92 * r],
          [t - 0.157 * r, r],
          [t - 0.054 * r, 0.968 * r],
          [t, 0.849 * r],
          [t, 0.463 * r]
        ],
        paint,
        n
      );
      this.turn(
        o,
        z,
        [
          [t + 0.001 * r, 0.515 * r],
          [t - 0.14 * r, 0.425 * r],
          [t - 0.24 * r, 0.4 * r],
          [t - 0.245 * r, 0]
        ],
        felt,
        6,
        { hard: true }
      );
    }
    knob(o, z, length, r, paint = paints.black, n = 32) {
      const { charcoal, nickel } = paints;
      this.sleeve(o, z, 0, 0.48 * length, r * 0.48, nickel, 20, r * 0.075);
      this.sleeve(o, z, 0.36 * length, 0.95 * length, 0.974 * r, paint, n * 3, 0.14 * r, 0, {
        ribs: n,
        depth: r * 0.038,
        rounding: 2
      });
      this.sleeve(o, z, 0.89 * length, length, 0.788 * r, charcoal, n, 0.035 * r);
      this.screw(move(o, z, length), z, r * 0.26, paints.black, false);
    }
  }
  T.Model = Model;
})();
;
/* barrel.js */
/* The short reflector and its side focuser. The body and mount are
   interpreted from "My 20kg companion" in the New Zealand journal.
   Millimetres in manufacturer-sized parts, metres in the scene. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const { sin, cos, PI } = Math;
  const { tau, add, sub, move, scale, unit, rotate, offset, cross } = T.math;
  const { D, tube: A, shell: C, focus: F, eye: E, rim: O, eyecup: R, optical } = T.rig;
  const {
    black,
    enamel,
    charcoal,
    steel,
    chrome,
    brass,
    copper,
    nickel,
    rubber,
    felt,
    glass,
    mirror,
    coating,
    ribbed,
    vernier,
    retainer,
    optics
  } = T.paints;
  const K = cross(A, E);
  const spoke = (phi) => move(scale(E, cos(phi)), K, sin(phi));
  const eyeFrame = [K, A, E];
  const base = (a, b, h) => offset(F, eyeFrame, a, b, h);
  const opposite = (v) => scale(v, -1);

  function tube(m) {
    m.start('Reflector');
    const x = { x: E, spacing: 0.0063 };
    // Rolled metal tube, inside blackened, exterior lacquer.
    m.turn(
      C,
      A,
      [
        [-0.31, 0.1046],
        [-0.297, 0.1046],
        [0.335, 0.1046],
        [0.358, 0.1046, charcoal],
        [0.358, 0.1027, felt],
        [-0.31, 0.1027]
      ],
      enamel,
      152,
      x
    );
    m.turn(
      C,
      A,
      [
        [0.343, 0.1044],
        [0.344, 0.1062],
        [0.3456, 0.1082],
        [0.348, 0.109],
        [0.355, 0.109],
        [0.3572, 0.1083],
        [0.359, 0.1068, steel],
        [0.359, 0.1061, black],
        [0.363, 0.1061],
        [0.3656, 0.1055],
        [0.3674, 0.104],
        [0.368, 0.1019],
        [0.368, 0.1002],
        [0.367, 0.099],
        [0.364, 0.0984, felt],
        [0.346, 0.0984],
        [0.343, 0.101],
        [0.343, 0.1044]
      ],
      black,
      160,
      x
    );
    m.sleeve(C, A, 0.3563, 0.3571, 0.1089, copper, 152, 0.0002, 0.1076);
    for (let i = 0; i < 3; i++)
      m.sleeve(C, A, 0.33 - i * 0.008, 0.331 - i * 0.008, 0.103, felt, 110, 0, 0.0997);
    // Mirror cell and the three sprung adjusters on the back.
    m.turn(
      C,
      A,
      [
        [-0.334, 0.0418],
        [-0.334, 0.071],
        [-0.332, 0.074],
        [-0.332, 0.085],
        [-0.33, 0.0878],
        [-0.33, 0.103],
        [-0.329, 0.106],
        [-0.327, 0.107],
        [-0.307, 0.107],
        [-0.306, 0.1055],
        [-0.304, 0.1055],
        [-0.3035, 0.107],
        [-0.295, 0.107],
        [-0.293, 0.1046],
        [-0.293, 0.1024],
        [-0.323, 0.1024],
        [-0.334, 0.0418]
      ],
      charcoal,
      128
    );
    m.sleeve(C, A, -0.332, -0.309, 0.067, felt, 64, 0.0017);
    m.sleeve(C, A, -0.307, -0.284, 0.1001, steel, 112, 0.001);
    // 185 mm illuminated diameter. The primary and the diagonal share the
    // dimensions of the unfolded ray path used in the eyepiece program.
    m.turn(
      C,
      A,
      Array.from({ length: 17 }, (_, i) => {
        const r = (0.0925 * (16 - i)) / 16;
        return [-0.28878 + (r * r) / (4 * 0.6975), r];
      }),
      mirror,
      144
    );
    for (let j = 0; j < 3; j++) {
      const v = spoke((tau * j) / 3 + 0.17);
      const u = move(C, v, 0.096);
      m.knob(move(u, A, -0.33), opposite(A), 0.019, 0.0097, black, 15);
      m.screw(move(move(C, spoke((tau * j) / 3 + 0.36), 0.094), A, -0.331), opposite(A), 0.0034);
    }
    // Spider and diagonal. The four vanes are individual flat blades.
    const spider = move(C, A, 0.258);
    const joint = move(C, A, 0.201);
    for (let j = 0; j < 4; j++) {
      const v = spoke((PI * j) / 2 + 0.4);
      m.beam(move(spider, v, 0.014), move(spider, v, 0.1035), 0.00095, 0.0146, felt, 0.0002, cross(A, v));
      m.sleeve(spider, v, 0.102, 0.1117, 0.0044, charcoal, 14, 0.0004);
      m.screw(move(spider, v, 0.1117), v, 0.0038, steel, false);
    }
    m.sleeve(spider, A, -0.013, 0.017, 0.017, black, 44, 0.0013);
    m.rod(move(spider, A, 0.018), move(joint, A, 0.004), 0.0061, steel, 24);
    const mirrorNormal = unit(sub(E, A));
    const long = unit(add(A, E)),
      short = cross(mirrorNormal, long);
    const count = 72;
    const centre = m.vertex(joint, mirrorNormal, 0.5, 0.5, coating);
    for (let i = 0; i <= count; i++) {
      const a = (i * tau) / count;
      const edge = move(move(joint, long, 0.0335 * Math.SQRT2 * cos(a)), short, 0.0335 * sin(a));
      const point = m.vertex(edge, mirrorNormal, 0.5 + 0.5 * cos(a), 0.5 + 0.5 * sin(a), coating);
      if (i) m.tri(centre, point - 1, point);
    }
    for (let j = 0; j < 10; j++) {
      const n = spoke((j * tau) / 10);
      m.screw(move(move(C, A, 0.349), n, 0.109), n, 0.0025, steel, false);
      m.screw(move(move(C, A, -0.315), n, 0.107), n, 0.0025, steel, false);
    }
    m.start('Tube rings');
    const side = unit(cross(A, D));
    for (const position of [-0.108, 0.082]) {
      const b = move(C, A, position);
      m.sleeve(b, A, -0.0126, 0.0126, 0.1064, rubber, 100, 0, 0.104);
      m.sleeve(b, A, -0.0112, 0.0112, 0.113, black, 120, 0.0013, 0.1055);
      m.sleeve(b, A, -0.0076, 0.0076, 0.11347, charcoal, 120, 0.00048, 0.111);
      const hinge = move(b, side, -0.113);
      m.sleeve(hinge, A, -0.0142, 0.0142, 0.0078, black, 24, 0.0009);
      m.sleeve(hinge, A, -0.016, 0.016, 0.0041, nickel, 14, 0.0005);
      for (const sign of [-1, 1]) {
        const latch = move(move(b, side, 0.116), D, sign * 0.0065);
        m.box(latch, [0.023, 0.018, 0.0084], black, 0.0014, [A, side, D]);
      }
      const screw = move(b, side, 0.119);
      m.sleeve(screw, D, -0.016, 0.017, 0.0035, nickel, 18, 0.0006);
      m.knob(move(screw, D, 0.008), D, 0.019, 0.009, black, 18);
      const shoe = move(b, D, -0.111);
      m.box(shoe, [0.026, 0.056, 0.015], charcoal, 0.0024, [A, side, D]);
      m.screw(move(move(shoe, side, 0.018), D, -0.0075), opposite(D), 0.0039, steel);
    }
    m.box(move(C, D, -0.12), [0.27, 0.045, 0.013], charcoal, 0.0026, [A, side, D]);
    m.box(move(C, D, -0.127), [0.276, 0.048, 0.0048], black, 0.00145, [A, side, D]);
    m.box(move(move(C, D, -0.122), side, -0.0228), [0.256, 0.0016, 0.0046], copper, 0.00048, [A, side, D]);
    // A narrow retaining strip between the upper halves of the clamps.
    m.beam(
      move(move(C, A, -0.107), D, 0.113),
      move(move(C, A, 0.082), D, 0.113),
      0.011,
      0.0032,
      black,
      0.00075,
      side
    );
    for (const a of [-0.107, 0.082]) m.screw(move(move(C, A, a), D, 0.115), D, 0.0037, steel);
  }

  function finder(m) {
    m.start('Finder');
    const up = spoke(1.364);
    const lateral = cross(A, up);
    const v = [up, lateral, A];
    const where = (h, z, x = 0) => offset(C, v, h, x, z);
    const c = where(0.167, 0.242);
    // Saddle shoe, fork and six set screws.
    m.box(where(0.108, 0.197), [0.013, 0.041, 0.062], black, 0.0024, v);
    m.box(where(0.114, 0.197), [0.008, 0.037, 0.057], steel, 0.0018, v);
    m.beam(where(0.115, 0.194), where(0.151, 0.188), 0.017, 0.032, black, 0.003, lateral);
    m.beam(where(0.116, 0.2), where(0.152, 0.272), 0.012, 0.021, black, 0.002, lateral);
    for (const z of [0.188, 0.272]) {
      const b = where(0.167, z);
      m.sleeve(b, A, -0.005, 0.005, 0.0244, black, 44, 0.00076, 0.019);
      for (let j = 0; j < 3; j++) {
        const n = rotate(up, A, (tau * j) / 3 + 0.15);
        m.sleeve(b, n, 0.0142, 0.025, 0.0018, chrome, 12);
        m.sleeve(b, n, 0.0246, 0.031, 0.0036, black, 16, 0.00033, 0, { ribs: 8, depth: 0.00021 });
      }
    }
    m.sleeve(c, A, -0.067, 0.057, 0.0162, enamel, 48, 0.0009);
    m.sleeve(c, A, 0.054, 0.069, 0.0174, steel, 52, 0.00045);
    m.sleeve(c, A, 0.063, 0.113, 0.0195, black, 60, 0.0009, 0.016);
    m.sleeve(c, A, 0.066, 0.0675, 0.01963, nickel, 56, 0.00022, 0.018);
    m.sleeve(c, A, 0.079, 0.081, 0.016, glass, 48, 0.00037);
    m.sleeve(c, A, -0.082, -0.053, 0.0177, rubber, 72, 0.0006, 0, { ribs: 36, depth: 0.00034 });
    m.sleeve(c, A, -0.101, -0.064, 0.0119, black, 40, 0.0006);
    m.sleeve(c, A, -0.106, -0.099, 0.0128, rubber, 44, 0.00085, 0.006);
    m.sleeve(c, A, -0.105, -0.104, 0.0071, coating, 36);
  }

  function focuser(m) {
    m.start('Rack and pinion');
    // The optical axis enters the tube here. Curve the mounting foot to
    // meet the shell. Three elevations of the rack are visible on approach.
    m.sleeve(F, A, -0.046, 0.046, 0.1126, black, 36, 0.0016, 0.104, { x: E, from: -0.398, to: 0.398 });
    m.box(base(0, 0, 0.111), [0.082, 0.089, 0.013], black, 0.0034, eyeFrame, 3);
    m.box(base(0, 0, 0.117), [0.075, 0.081, 0.006], charcoal, 0.0016, eyeFrame);
    for (const j of [-1, 1])
      for (const k of [-1, 1]) {
        const screw = base(j * 0.0316, k * 0.0344, 0.12);
        m.screw(screw, E, 0.00372, nickel, true, 20);
      }
    m.turn(
      F,
      E,
      [
        [0.119, 0.036],
        [0.122, 0.036],
        [0.1235, 0.034],
        [0.1246, 0.033],
        [0.125, 0.0311],
        [0.132, 0.029],
        [0.153, 0.029],
        [0.157, 0.0289],
        [0.161, 0.0268],
        [0.163, 0.025],
        [0.163, 0.0231],
        [0.161, 0.0227],
        [0.119, 0.0224],
        [0.119, 0.036]
      ],
      charcoal,
      96
    );
    m.sleeve(F, E, 0.159, 0.164, 0.0273, black, 92, 0.00068, 0.02147);
    m.sleeve(F, E, 0.1628, 0.1646, 0.0246, nickel, 80, 0.00043, 0.0217);
    m.box(base(0, -0.025, 0.136), [0.064, 0.027, 0.0307], black, 0.0042, eyeFrame, 3);
    m.box(base(0, -0.039, 0.136), [0.055, 0.004, 0.024], steel, 0.0019, eyeFrame);
    // Machined rack teeth and retaining strap.
    m.box(base(0, -0.0217, 0.181), [0.0086, 0.0029, 0.046], brass, 0.00047, eyeFrame);
    for (let j = 0; j < 21; j++)
      m.box(base(0, -0.0231, 0.159 + j * 0.0017), [0.0081, 0.0008, 0.00069], brass, 0.00017, eyeFrame, 1);
    for (const sign of [-1, 1]) {
      m.screw(base(0.0191 * sign, -0.0411, 0.134), opposite(A), 0.0033, steel, false);
      const axis = scale(K, sign),
        c = base(0, -0.029, 0.136);
      m.sleeve(c, axis, 0.028, 0.0437, 0.00527, chrome, 36, 0.0008);
      m.sleeve(c, axis, 0.032, 0.0373, 0.0084, steel, 36, 0.0006);
      m.sleeve(c, axis, 0.0401, 0.0495, 0.0093, black, 36, 0.0009);
      m.turn(
        c,
        axis,
        [
          [0.042, 0.003],
          [0.042, 0.018],
          [0.0426, 0.0201],
          [0.0434, 0.0207],
          [0.054, 0.0207],
          [0.055, 0.02041],
          [0.056, 0.0193],
          [0.056, 0.0158],
          [0.0556, 0.0142],
          [0.053, 0.0124],
          [0.053, 0.003]
        ],
        black,
        132,
        { ribs: 44, depth: 0.00064, bore: 0.0186 }
      );
      m.sleeve(c, axis, 0.0529, 0.0533, 0.0121, rubber, 52, 0.00011);
      m.sleeve(c, axis, 0.0532, 0.0545, 0.00545, charcoal, 32, 0.00047);
      if (sign === -1) {
        m.sleeve(c, axis, 0.0542, 0.0592, 0.0062, chrome, 40, 0.0007);
        m.sleeve(c, axis, 0.059, 0.0714, 0.0112, copper, 112, 0.0008, 0, { ribs: 28, depth: 0.00026 });
        m.sleeve(c, axis, 0.071, 0.072, 0.00968, charcoal, 52, 0.00024);
        m.screw(move(c, axis, 0.072), axis, 0.0035, black, true);
      } else m.screw(move(c, axis, 0.0545), axis, 0.00311, steel, true);
    }
    // Drawtube, engraved scale, adapter, compression lock and stop ring.
    m.sleeve(F, E, 0.122, 0.201, 0.0211, chrome, 96, 0.00046, 0, { x: A });
    m.sleeve(F, E, 0.1646, 0.194, 0.02118, vernier, 128, 0, 0.021, { x: K });
    m.sleeve(F, E, 0.1933, 0.2128, 0.0246, black, 96, 0.00091);
    m.sleeve(F, E, 0.1951, 0.1968, 0.02471, brass, 96, 0.00044, 0.024);
    m.sleeve(F, E, 0.199, 0.207, 0.0252, charcoal, 160, 0.0007, 0, { ribs: 80, depth: 0.000337 });
    m.sleeve(F, E, 0.211, 0.2145, 0.0238, steel, 100, 0.00031);
    const lock = unit(move(A, K, -0.42));
    m.knob(base(0, 0, 0.209), lock, 0.044, 0.0068, steel, 20);
    m.knob(base(0, 0, 0.142), A, 0.046, 0.0075, black, 21);
    // 25 mm ocular. A thin champagne line just behind the knurl.
    m.turn(
      O,
      E,
      [
        [-0.037, 0.0212],
        [-0.033, 0.0221],
        [-0.031, 0.0225],
        [-0.029, 0.0224],
        [-0.026, 0.0214],
        [-0.017, 0.0216],
        [-0.014, 0.0219],
        [-0.008, 0.0226],
        [-0.004, 0.0226],
        [-0.0028, 0.0217],
        [-0.0028, 0.0189],
        [-0.028, 0.0189]
      ],
      charcoal,
      144,
      { x: optical[0] }
    );
    m.sleeve(O, E, -0.0325, -0.03147, 0.02255, brass, 144, 0.00016, 0.0213);
    m.sleeve(O, E, -0.028, -0.012, 0.02294, ribbed, 288, 0.00089, 0.0209, {
      ribs: 96,
      depth: 0.0003,
      x: optical[0]
    });
    m.sleeve(O, E, -0.0132, -0.01256, 0.02304, nickel, 176, 0.000115, 0.0215);
  }
  function ocular(m) {
    m.start('Eye guard and retaining cell');
    const x = optical[0],
      fit = { x, planar: 0.0282 };
    // A soft rolled lip which can be folded down for viewing with glasses.
    // The central lens is recessed. Its front vertex is the zero of relief.
    m.turn(
      O,
      E,
      [
        [-0.0114, 0.0216],
        [-0.0112, 0.0225],
        [-0.0108, 0.02315],
        [-0.0104, 0.02336],
        [-0.0098, R],
        [-0.0068, R],
        [-0.0057, 0.02323],
        [-0.0048, 0.0229],
        [-0.0042, 0.02235],
        [-0.0029, 0.02235],
        [-0.0014, 0.02254],
        [0.0007, 0.0229],
        [0.0036, 0.02351],
        [0.00566, 0.02396],
        [0.0067, 0.02401],
        [0.00729, 0.02394],
        [0.00782, 0.02368],
        [0.00808, 0.02328],
        [0.00823, 0.02283],
        [0.00819, 0.02246],
        [0.00797, 0.02205],
        [0.00763, 0.02182],
        [0.00721, 0.02162],
        [0.00548, 0.02116],
        [0.00287, 0.02048],
        [0.00123, 0.02002],
        [0.0008, 0.01975],
        [0.00057, 0.01959],
        [-0.0004, 0.01954],
        [-0.00245, 0.01942],
        [-0.0033, 0.01946],
        [-0.00367, 0.01997],
        [-0.0083, 0.02069],
        [-0.0114, 0.0216]
      ],
      rubber,
      224,
      { x }
    );
    for (let j = 0; j < 3; j++)
      m.torus(move(O, E, -0.00966 + 0.00089 * j), E, 0.02334, 0.000155, rubber, 200, 9, x);
    m.sleeve(O, E, -0.00372, 0.000799, 0.0203, black, 224, 0.00038, 0.0152, { x });
    m.sleeve(O, E, 0.000653, 0.00083, 0.01906, charcoal, 224, 0.000038, 0.01847, { x });
    m.sleeve(O, E, -0.00197, 0.000747, 0.01849, steel, 224, 0.00013, 0.0157, { x });
    for (let j = 0; j < 5; j++) {
      const l = -0.00071 + j * 0.000321;
      m.sleeve(O, E, l, l + 0.000154, 0.01582, black, 184, 0.000047, 0.01418 + j * 0.000246, { x });
    }
    // Opposed spanner notches, cut into the cell. No iris blades.
    for (const a of [0.227, PI + 0.227]) {
      m.sleeve(O, E, 0.000728, 0.00116, 0.01795, retainer, 128, 0.000085, 0.01516, {
        x,
        planar: 0.04,
        from: a + 0.046,
        to: a + PI - 0.046
      });
      const n = rotate(x, E, a);
      m.box(move(move(O, n, 0.01639), E, 0.000806), [0.0026, 0.00151, 0.00022], felt, 0.000085, [
        n,
        cross(E, n),
        E
      ]);
    }
    for (const [r, a] of [
      [0.01866, 0.000829],
      [0.01536, 0.00114],
      [0.01446, -0.00044]
    ])
      m.torus(move(O, E, a), E, r, 0.000066, steel, 208, 6, x);
    m.sleeve(O, E, -0.0025, -0.00041, 0.01436, felt, 196, 0.00011, 0.01396, { x });
    // Front surface of the eye doublet. Use the same radius in millimetres
    // as the reverse trace, down to the contact with the retaining ring.
    const rad = 0.1396648;
    m.turn(
      O,
      E,
      Array.from({ length: 29 }, (_, i) => {
        const r = (0.0141 * (28 - i)) / 28;
        return [Math.sqrt(rad * rad - r * r) - rad, r];
      }),
      optics,
      224,
      fit
    );
  }
  T.reflectorSteps = function* (m) {
    for (const part of [tube, finder, focuser, ocular]) {
      part(m);
      yield;
    }
  };
  T.reflector = (m) => {
    for (const step of T.reflectorSteps(m)) {
      /* The print/bake tools are synchronous. */
    }
  };
})();
;
/* mount.js */
/* Equatorial head, dovetail, counterweight, slow-motion controls and
   three folding steel legs. All axes meet the optical model in camera.js. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const { cos, sin } = Math;
  const { tau, move, scale, cross, unit, offset, sub, yAxis: Y } = T.math;
  const { tube: A, P, D, head: H, pivot: G } = T.rig;
  const { black, charcoal, steel, chrome, brass, copper, nickel, rubber, ribbed, silverScale, darkScale } =
    T.paints;
  const opposite = (v) => scale(v, -1);
  const footmarks = [];
  const ringVector = (angle) => [cos(angle), 0, sin(angle)];
  function tripod(m) {
    m.start('Tripod');
    const centre = [0, 0.82, 0];
    // Captive bolt and cast hub. Leave the gap between the hinge ears.
    m.turn(
      centre,
      Y,
      [
        [-0.038, 0],
        [-0.038, 0.035],
        [-0.0365, 0.041],
        [-0.031, 0.047],
        [-0.018, 0.048],
        [-0.012, 0.064],
        [-0.005, 0.066],
        [0.006, 0.055],
        [0.012, 0.052],
        [0.014, 0.05],
        [0.014, 0]
      ],
      charcoal,
      64
    );
    m.sleeve(centre, Y, 0.012, 0.016, 0.055, black, 72, 0.0007);
    m.sleeve(centre, Y, 0.016, 0.026, 0.0517, steel, 82, 0.00087);
    m.sleeve(centre, Y, 0.021, 0.024, 0.052, copper, 74, 0.00048, 0.0501);
    m.sleeve(centre, Y, -0.248, -0.038, 0.0065, chrome, 16);
    m.sleeve(centre, Y, -0.1, -0.034, 0.023, black, 32, 0.0027);
    m.sleeve(centre, Y, -0.109, -0.089, 0.0277, ribbed, 72, 0.00146, 0, { ribs: 24, depth: 0.00068 });
    m.sleeve(centre, Y, -0.167, -0.109, 0.01267, steel, 18, 0.0009);
    m.sleeve(centre, Y, -0.203, -0.158, 0.02245, black, 30, 0.00156);
    m.sleeve(centre, Y, -0.29, -0.196, 0.0075, black, 20, 0.0007);
    const legs = [];
    for (let j = 0; j < 3; j++) {
      const radial = ringVector((j / 3 + 0.051) * tau);
      const lateral = cross(Y, radial);
      const pin = move(move(centre, Y, -0.0235), radial, 0.0643);
      const foot = move([0, 0.0093, 0], radial, 0.448);
      footmarks.push(foot);
      const delta = sub(foot, pin);
      const length = Math.hypot(...delta),
        down = unit(delta);
      const out = unit(cross(lateral, opposite(down)));
      const where = (p, s = 0, k = 0) => move(move(move(pin, down, p), lateral, s), out, k);
      for (const side of [-1, 1]) {
        m.box(
          move(move(pin, radial, -0.019), lateral, 0.0247 * side),
          [0.059, 0.041, 0.0115],
          black,
          0.0041,
          [radial, Y, lateral]
        );
        m.sleeve(pin, scale(lateral, side), 0.019, 0.0312, 0.0188, charcoal, 32, 0.0016);
        m.sleeve(pin, scale(lateral, side), 0.0312, 0.0327, 0.0138, steel, 30, 0.00058);
        m.screw(move(pin, lateral, 0.0327 * side), scale(lateral, side), 0.0075, nickel, false);
      }
      m.sleeve(pin, lateral, -0.024, 0.024, 0.0195, black, 32, 0.00163);
      m.turn(
        pin,
        down,
        [
          [-0.007, 0.013],
          [0.002, 0.018],
          [0.018, 0.0196],
          [0.037, 0.0249],
          [0.043, 0.0257],
          [0.079, 0.025],
          [0.083, 0.024],
          [0.084, 0.0216],
          [0.085, 0.0214],
          [0.0852, 0.0187]
        ],
        black,
        36
      );
      m.sleeve(pin, down, 0.074, 0.078, 0.0258, steel, 32, 0.0006, 0.023);
      m.sleeve(pin, down, 0.084, 0.548, 0.01935, steel, 40, 0.0016);
      m.sleeve(pin, down, 0.094, 0.509, 0.01945, chrome, 44, 0, 0.0192);
      m.sleeve(pin, down, 0.492, 0.563, 0.0233, black, 36, 0.002);
      m.sleeve(pin, down, 0.506, 0.509, 0.02372, charcoal, 32, 0.00045, 0.0224);
      m.sleeve(pin, down, 0.545, 0.556, 0.0243, charcoal, 32, 0.00037, 0.0224);
      m.sleeve(pin, down, 0.559, length - 0.014, 0.01575, chrome, 36, 0.00063);
      const lock = where(0.533);
      m.box(move(lock, out, 0.022), [0.024, 0.019, 0.036], black, 0.00287, [lateral, out, down]);
      m.knob(move(lock, out, 0.027), out, 0.034, 0.0126, black, 18);
      m.turn(
        foot,
        down,
        [
          [-0.068, 0.0152],
          [-0.064, 0.0207],
          [-0.058, 0.0207],
          [0, 0.018],
          [0.007, 0.015],
          [0.011, 0.009],
          [0.011, 0]
        ],
        rubber,
        24
      );
      for (let n = 0; n < 3; n++)
        m.sleeve(
          foot,
          down,
          -0.061 + n * 0.006,
          -0.0584 + n * 0.006,
          0.021 - n * 0.00045,
          charcoal,
          24,
          0.00054,
          0.0191
        );
      const brake = where(0.366);
      m.sleeve(brake, down, -0.016, 0.016, 0.0222, black, 32, 0.00079, 0.019);
      m.box(move(brake, out, -0.024), [0.028, 0.021, 0.024], charcoal, 0.003, [lateral, out, down]);
      m.sleeve(brake, lateral, -0.024, 0.024, 0.0036, steel, 14);
      m.screw(where(0.366, 0.015, -0.027), lateral, 0.0046, nickel);
      m.screw(where(0.366, -0.015, -0.027), opposite(lateral), 0.0046, nickel);
      const anchor = move(brake, out, -0.024);
      const tie = move([0, 0.512, 0], radial, 0.034);
      // Twin folded edges of the pressed steel spreader.
      m.beam(tie, anchor, 0.019, 0.00247, charcoal, 0, lateral);
      for (const side of [-1, 1]) {
        m.beam(
          move(tie, lateral, 0.00855 * side),
          move(anchor, lateral, 0.00855 * side),
          0.0017,
          0.011,
          black,
          0,
          lateral
        );
      }
      legs.push({ radial, lateral, anchor });
    }
    m.sleeve([0, 0.512, 0], Y, -0.012, 0.014, 0.052, black, 42, 0.00172);
    m.sleeve([0, 0.512, 0], Y, -0.024, 0.066, 0.0137, steel, 20, 0.00081);
    m.knob([0, 0.501, 0], opposite(Y), 0.026, 0.0227, black, 22);
    for (const { radial, lateral } of legs) {
      const cup = move([0, 0.553, 0], radial, 0.086);
      m.sleeve(cup, Y, -0.004, 0.011, 0.0341, black, 36, 0.00073, 0.0286);
      m.sleeve(cup, Y, -0.004, 0.0018, 0.0304, black, 36, 0.00038, 0.0193);
      m.sleeve(cup, Y, -0.002, 0.009, 0.0206, black, 26, 0.00052, 0.0185);
      m.beam([0, 0.55, 0], move(cup, radial, -0.024), 0.035, 0.004, black, 0.0014, lateral);
      m.beam(move(cup, lateral, 0.0296), [0, 0.55, 0], 0.0074, 0.004, black, 0.0007);
      m.screw(move([0, 0.555, 0], radial, 0.044), Y, 0.0039, nickel);
    }
  }

  function mount(m) {
    m.start('Equatorial head');
    const Z = unit([-P[0], 0, -P[2]]);
    const X = cross(Y, Z);
    const shaft = opposite(D);
    const centre = move(H, Z, -0.014);
    const full = move(centre, Y, -0.081);
    m.sleeve(full, Y, -0.007, 0.011, 0.055, black, 72, 0.00164);
    m.sleeve(full, Y, 0.01, 0.012, 0.0535, nickel, 68, 0.00046, 0.042);
    m.turn(
      full,
      Y,
      [
        [0.0117, 0],
        [0.0117, 0.0539],
        [0.0151, 0.055],
        [0.023, 0.0549],
        [0.026, 0.0512],
        [0.04, 0.048],
        [0.043, 0.042],
        [0.043, 0.025],
        [0.043, 0]
      ],
      black,
      54
    );
    for (const side of [-1, 1]) {
      // Altitude yoke.
      const pole = move(H, X, 0.029 * side);
      m.beam(move(pole, Y, -0.053), pole, 0.059, 0.0121, charcoal, 0.0047, Z);
      m.sleeve(pole, scale(X, side), -0.005, 0.011, 0.0345, charcoal, 48, 0.0015);
      m.sleeve(pole, scale(X, side), 0.0107, 0.0148, 0.024, steel, 36, 0.0011);
      m.sleeve(pole, scale(X, side), 0.0141, 0.0162, 0.0158, nickel, 28, 0.00047);
      m.sleeve(pole, scale(X, side), 0.016, 0.022, 0.0121, steel, 6, 0.00074);
      m.screw(move(pole, X, 0.0221 * side), scale(X, side), 0.0063, black, false);
      const fine = offset(full, [X, Y, Z], 0.034 * side, 0.023, 0.019);
      m.knob(fine, unit([side, 0, 0.7]), 0.045, 0.0095, black, 14);
    }
    m.sleeve(H, X, -0.029, 0.029, 0.0242, black, 44, 0.002);
    m.sleeve(H, P, -0.052, 0.077, 0.0315, black, 52, 0.003);
    m.sleeve(H, P, -0.061, -0.024, 0.0216, steel, 44, 0.00087);
    m.sleeve(H, P, -0.087, -0.054, 0.0188, black, 44, 0.00073);
    m.sleeve(H, P, -0.091, -0.078, 0.0214, rubber, 64, 0.0015, 0, { ribs: 32, depth: 0.00044 });
    m.sleeve(H, P, -0.097, -0.088, 0.0178, charcoal, 42, 0.00086);
    m.turn(
      H,
      P,
      [
        [0.017, 0.024],
        [0.028, 0.039],
        [0.033, 0.0397],
        [0.038, 0.045],
        [0.046, 0.046],
        [0.074, 0.046],
        [0.081, 0.044],
        [0.085, 0.0432],
        [0.086, 0.039]
      ],
      charcoal,
      64
    );
    m.sleeve(H, P, 0.042, 0.049, 0.0466, black, 72, 0.00091);
    m.sleeve(H, P, 0.056, 0.076, 0.0465, black, 72, 0.001);
    m.sleeve(H, P, 0.077, 0.084, 0.04418, brass, 80, 0.00033);
    m.sleeve(H, P, 0.084, 0.096, 0.0442, silverScale, 92, 0.00025, 0, { x: X });
    m.sleeve(H, P, 0.096, 0.104, 0.0431, black, 84, 0.0009);
    m.sleeve(H, P, 0.098, 0.1, 0.04332, copper, 80, 0.00036, 0.042);
    m.turn(
      G,
      D,
      [
        [-0.075, 0.0312],
        [-0.073, 0.0322],
        [-0.058, 0.0322],
        [-0.054, 0.0406],
        [-0.049, 0.0423],
        [0.046, 0.0423],
        [0.052, 0.0413],
        [0.057, 0.0447],
        [0.08, 0.0451],
        [0.081, 0.0424],
        [0.081, 0.032]
      ],
      black,
      68
    );
    m.sleeve(G, D, -0.065, -0.051, 0.03725, charcoal, 40, 0.00135);
    m.sleeve(G, D, 0.041, 0.052, 0.0432, steel, 72, 0.00065);
    m.sleeve(G, D, 0.063, 0.078, 0.04546, darkScale, 68, 0.00034, 0, { x: P });
    m.sleeve(G, D, 0.079, 0.083, 0.045, nickel, 72, 0.0005);
    m.sleeve(G, D, 0.0832, 0.12, 0.043, black, 72, 0.0019);
    m.sleeve(G, D, 0.113, 0.118, 0.04336, copper, 66, 0.00062, 0.041);
    const b = unit(cross(A, D));
    const saddle = [A, opposite(b), D];
    m.box(move(G, D, 0.139), [0.115, 0.082, 0.041], black, 0.0052, saddle, 3);
    m.box(move(G, D, 0.158), [0.127, 0.072, 0.021], charcoal, 0.0034, saddle);
    for (const s of [-1, 1]) {
      m.box(move(move(G, D, 0.1645), b, s * 0.03), [0.126, 0.015, 0.026], black, 0.0016, saddle);
      m.knob(move(move(G, D, 0.156), A, s * 0.032), opposite(b), 0.062, 0.0124, black, 19);
    }
    // Counterweight bar and dark split weight.
    m.sleeve(G, shaft, 0.069, 0.168, 0.0257, charcoal, 54, 0.0017);
    m.sleeve(G, shaft, 0.134, 0.164, 0.0262, copper, 54, 0.00064);
    m.sleeve(G, shaft, 0.15, 0.154, 0.02623, black, 56, 0.00036, 0.0251);
    m.sleeve(G, shaft, 0.161, 0.166, 0.0263, brass, 52, 0.00041);
    m.sleeve(G, shaft, 0.164, 0.509, 0.0104, chrome, 46, 0.0011);
    m.sleeve(G, shaft, 0.234, 0.475, 0.01055, nickel, 54, 0.00021, 0.0092);
    for (const p of [0.328, 0.4073]) {
      m.sleeve(G, shaft, p - 0.0392, p + 0.0391, 0.0602, black, 66, 0.00627, 0.0103, { rounding: 3 });
      m.sleeve(G, shaft, p - 0.026, p - 0.0236, 0.06068, charcoal, 59, 0.00071, 0.0596);
      m.knob(move(move(G, shaft, p + 0.007), P, 0.0553), P, 0.0292, 0.0083, steel, 16);
    }
    m.sleeve(G, shaft, 0.452, 0.489, 0.0145, black, 30, 0.0012);
    m.sleeve(G, shaft, 0.49, 0.505, 0.0183, steel, 34, 0.0012);
    m.screw(move(G, shaft, 0.505), shaft, 0.0063);
    // Manual slow-motion shafts with flexible cable sections.
    function control(centre, axis, bend, reach) {
      m.sleeve(centre, axis, 0.012, 0.042, 0.0194, charcoal, 34, 0.00145);
      m.sleeve(centre, axis, 0.039, 0.068, 0.0062, nickel, 22, 0.00056);
      m.sleeve(centre, axis, 0.057, 0.084, 0.009, black, 24, 0.00156);
      const start = move(centre, axis, 0.074);
      const end = move(move(start, axis, reach), bend, 0.041);
      m.cord(
        start,
        move(start, axis, 0.033),
        move(move(end, bend, -0.019), axis, -0.03),
        end,
        0.00376,
        rubber,
        20,
        12
      );
      const exit = unit(move(axis, bend, 0.61));
      m.knob(end, exit, 0.0427, 0.0178, black, 25);
    }
    control(move(H, P, 0.062), unit([-1, -0.17, 0.25]), opposite(Y), 0.158);
    control(move(G, D, 0.091), unit([0.71, -0.2, 0.84]), opposite(Y), 0.132);
    const front = unit([-0.85, 0.1, 0.48]);
    m.knob(move(move(G, D, 0.014), front, 0.037), front, 0.031, 0.0099, steel, 18);
  }
  T.standSteps = function* (m) {
    footmarks.length = 0;
    tripod(m);
    yield;
    mount(m);
    yield;
  };
  T.stand = (m) => {
    for (const step of T.standSteps(m)) {
      /* Keep the same vertex order in the bake. */
    }
  };
  T.feet = footmarks;
})();
;
/* ground.js */
/* A low shingle spit. Geometry is kept in the same metre space as the
   camera and mounting feet. Shore, stones and bent blades all move in
   parallax. The lake itself is sampled by reflection rays in water.js. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const { sin, cos, sqrt, min, max, exp, pow, floor, hypot } = Math;
  const {
    tau,
    clamp,
    mix,
    smooth,
    RNG,
    unit,
    sub,
    add,
    cross,
    move,
    rotate,
    xAxis: X,
    yAxis: Y,
    zAxis: Z
  } = T.math;
  const { rock, soil, grass, dry } = T.paints;
  const shoreRight = unit([0.956, 0, 0.292]);
  const outward = [shoreRight[2], 0, -shoreRight[0]];
  function world(x, z, h) {
    return move(move([0, h, 0], shoreRight, x), outward, z);
  }
  const edge = (x) =>
    0.75 +
    0.87 * x +
    0.84 * exp(-x * x * 0.7) -
    0.33 * exp(-1.1 * (x + 0.7) * (x + 0.7)) +
    0.094 * sin(5.13 * x + 0.4) +
    0.048 * cos(14.76 * x) +
    0.028 * sin(39.65 * x - 0.61) +
    0.0144 * cos(96 * x);
  const land = (x, z) => {
    const delta = z - edge(x);
    const shape =
      0.012 * sin(x * 5 + z * 3) +
      0.018 * cos(z * 6.3 - 0.711 * x) * sin(6.3 * x - 2.21 * z) +
      0.005 * cos(21.75 * x + z * 9) * cos(16.77 * z + 4.5 * x) +
      0.0023 * sin(74 * x - 41.6 * z);
    const bank = 0.074 * smooth(1.23, 2.06, x) * smooth(0.39, -0.86, z);
    const rough = shape + bank - 0.0101;
    const y = mix(rough, -0.079, smooth(-0.287, 0.018, delta));
    const p = world(x, z, y);
    const lamp = T.rig.lamp;
    const distance = hypot(p[0] - lamp[0], p[2] - lamp[2]);
    if (distance < 0.146) return mix(0.004, y, smooth(0.049, 0.146, distance));
    for (const leg of T.feet) {
      const d = hypot(p[0] - leg[0], p[2] - leg[2]);
      if (d < 0.091) return y * smooth(0.024, 0.091, d);
    }
    return y;
  };
  function* floorMesh(m) {
    m.start('Shingle');
    const n = 156,
      k = 53;
    for (let j = 0; j <= k; j++) {
      const v = j / k;
      const first = m.count;
      for (let i = 0; i <= n; i++) {
        const x = -3 + (8.6 * i) / n;
        const z = mix(-3.398, edge(x) + 0.02, v);
        const h = land(x, z);
        const dx = world(0.024, 0, land(x + 0.012, z) - land(x - 0.012, z));
        const dz = world(0, 0.024, land(x, z + 0.012) - land(x, z - 0.012));
        const normal = unit(cross(dx, dz));
        m.vertex(world(x, z, h), normal, x, z, soil, 0, 0.648 + 0.09 * cos(3 * x + 7 * z), edge(x) - z);
      }
      if (j) m.join(first - n - 1, first, n);
      yield;
    }
  }

  function stoneForm(order) {
    const t = (1 + sqrt(5)) / 2;
    const pos = [
      [-1, t, 0],
      [1, t, 0],
      [-1, -t, 0],
      [1, -t, 0],
      [0, -1, t],
      [0, 1, t],
      [0, -1, -t],
      [0, 1, -t],
      [t, 0, -1],
      [t, 0, 1],
      [-t, 0, -1],
      [-t, 0, 1]
    ].map(unit);
    let tris = [
      [0, 11, 5],
      [0, 5, 1],
      [0, 1, 7],
      [0, 7, 10],
      [0, 10, 11],
      [1, 5, 9],
      [5, 11, 4],
      [11, 10, 2],
      [10, 7, 6],
      [7, 1, 8],
      [3, 9, 4],
      [3, 4, 2],
      [3, 2, 6],
      [3, 6, 8],
      [3, 8, 9],
      [4, 9, 5],
      [2, 4, 11],
      [6, 2, 10],
      [8, 6, 7],
      [9, 8, 1]
    ];
    for (let j = 0; j < order; j++) {
      const memo = new Map();
      const next = [];
      const midpoint = (a, b) => {
        const key = min(a, b) * 8192 + max(a, b);
        if (!memo.has(key)) memo.set(key, pos.push(unit(add(pos[a], pos[b]))) - 1);
        return memo.get(key);
      };
      for (const [a, b, c] of tris) {
        const d = midpoint(a, b),
          e = midpoint(b, c),
          f = midpoint(c, a);
        next.push([a, d, f], [b, e, d], [c, f, e], [d, e, f]);
      }
      tris = next;
    }
    return { pos, tris };
  }
  function* shingle(m, rand) {
    m.start('Lake stones');
    const cache = [0, 1, 2].map(stoneForm);
    const nudge = () => rand() - 0.5;
    function stone(x, z, r, gain) {
      const grade = r > 0.104 ? 2 : r > 0.026 ? 1 : 0;
      const { pos, tris } = cache[grade];
      const h = land(x, z);
      const az = rand() * tau;
      const rY = r * (0.31 + 0.39 * rand()),
        rZ = r * (0.47 + 0.42 * rand());
      const side = unit([cos(az), 0.417 * nudge(), sin(az)]);
      const chord = unit(cross(side, Y));
      const up = unit(cross(chord, side));
      const jolt = 0.28 * nudge(),
        smoothness = 0.045 + 0.08 * rand();
      const colour = rand();
      const o = world(x, z, h + rY * mix(-0.096, 0.25, rand()));
      const vertices = pos.map(([a, b, c]) => {
        // An oblique fracture plane and a broad worn top, each different.
        const g = 1 + smoothness * nudge() + jolt * a * c;
        const a1 = clamp(g * a, -0.902, 0.788 + 0.196 * b);
        const b1 = min(g * b, 0.769 - jolt * a - 0.064 * c);
        const c1 = clamp(g * c, -0.76 - 0.232 * a, 0.912);
        return move(move(move(o, side, r * a1), up, rY * b1), chord, rZ * c1);
      });
      const normals = pos.map(() => [0, 0, 0]);
      const first = m.count;
      for (const [a, b, c] of tris) {
        const n = unit(cross(sub(vertices[b], vertices[a]), sub(vertices[c], vertices[a])));
        for (const i of [a, b, c]) normals[i] = add(normals[i], n);
        m.tri(first + a, first + b, first + c);
      }
      m.gain = gain;
      for (let i = 0; i < pos.length; i++) {
        const v = vertices[i],
          t = clamp(0.4 + ((v[1] - h) / rY) * 0.9);
        m.vertex(v, unit(normals[i]), pos[i][0], pos[i][2], rock, 0, mix(0.197, 0.911, t), colour);
      }
      m.gain = 1;
    }
    const seen = new Map();
    const bin = (x, z) => x * 4096 + z;
    // A broad distribution of sizes, with low stones overlapping at
    // the waterline. Keep a shallow, level patch around each rubber foot.
    function place(x, z, r, gain) {
      if (z > edge(x) + r * 0.31) return;
      const p = world(x, z, 0);
      if (hypot(p[0] - T.rig.lamp[0], p[2] - T.rig.lamp[2]) < 0.041 + 0.88 * r) return;
      if (T.feet.some((f) => hypot(p[0] - f[0], p[2] - f[2]) < 0.023 + r * 0.835)) return;
      const i = floor(x / 0.12),
        j = floor(z / 0.12);
      for (let u = i - 2; u <= i + 2; u++)
        for (let v = j - 2; v <= j + 2; v++) {
          const group = seen.get(bin(u, v));
          if (!group) continue;
          for (const [sx, sz, sr] of group) {
            const d2 = (x - sx) ** 2 + (z - sz) ** 2;
            if (d2 < (0.716 * (r + sr)) ** 2) return;
          }
        }
      const key = bin(i, j);
      if (!seen.has(key)) seen.set(key, []);
      seen.get(key).push([x, z, r]);
      stone(x, z, r, gain);
    }
    for (const [x, z, r] of [
      [0.816, 1.54, 0.158],
      [1.24, 1.52, 0.191],
      [0.885, 0.38, 0.097],
      [-0.86, 0.07, 0.128],
      [-0.725, 0.04, 0.075],
      [-1.2, -0.417, 0.133],
      [-0.585, -0.72, 0.108],
      [0.618, -0.59, 0.134],
      [1.76, 2.42, 0.217]
    ]) {
      place(x, z, r, 0.55);
    }
    for (let i = 0; i < 152; i++) {
      const x = mix(-1.88, 3.62, rand());
      place(x, edge(x) - 0.225 * rand(), 0.045 + rand() ** 2 * 0.083, mix(0.29, 1.22, rand()));
      if (i % 32 === 31) yield;
    }
    for (let j = 0; j < 4; j++) {
      const count = [223, 842, 2791, 5420][j];
      for (let i = 0; i < count; i++) {
        const x = mix(-1.69, 2.38, rand());
        const z = mix(-1.36, min(edge(x), 2.67), rand());
        const size = [0.056, 0.027, 0.012, 0.005][j] * mix(0.85, 1.94, rand());
        place(x, z, size, 0.179 + 1.13 * rand() ** 1.16);
        if (i % 64 === 63) yield;
      }
    }
  }
  function* blades(m, rand) {
    m.start('Tussocks');
    function* patch(x, z, h, count, type) {
      const o = world(x, z, land(x, z) - 0.024);
      const lean = rotate(X, Y, -0.28 + rand() * 0.4);
      for (let j = 0; j < count; j++) {
        const phi = tau * rand();
        const side = [cos(phi), 0, sin(phi)];
        const tangent = cross(Y, side);
        const variant = rand(),
          long = variant < 0.09;
        const density = rand() ** 0.67;
        const root = move(o, side, density * h * 0.205 * rand());
        const aim = unit(move(side, tangent, (rand() - 0.5) * 0.65));
        const length = h * (long ? 1.17 : 0.53 + 0.46 * rand());
        const lift = length * (1 - 0.258 * density);
        const width = h * mix(0.0043, 0.0125, rand()) * (long ? 0.47 : 1);
        const bend = long ? 0.29 : mix(0.25, 1.03, density);
        const wave = rand() * tau;
        const tone = rand();
        const winding = rand() - 0.5;
        const k = h < 0.1 ? 4 : 7;
        m.gain = 0.26 + tone * 0.824;
        const blade = (u) => {
          let p = move(root, Y, lift * (u - 0.785 * bend * u * u));
          p = move(p, aim, length * (0.203 * u + bend * 0.722 * u * u));
          p = move(p, lean, u * u * length * 0.16);
          return move(p, tangent, sin(5.14 * u + wave) * 0.0191 * length);
        };
        for (let i = 0; i <= k; i++) {
          const u = i / k;
          const centre = blade(u);
          const f = unit(sub(blade(u + 0.062), blade(u - 0.062)));
          const n = unit(rotate(tangent, f, winding * (3 * u + 0.76)));
          const e = cross(f, n);
          const r = width * pow(1 - u, 0.725);
          const first = m.count;
          for (const l of [-1, 1]) {
            m.vertex(
              move(centre, e, l * r),
              unit(move(n, e, l * 0.463)),
              (l + 1) / 2,
              u,
              type && tone > 0.28 ? dry : grass,
              0,
              0.19 + smooth(0, 0.8, u) * 0.78,
              tone
            );
          }
          if (i) m.quad(first - 2, first - 1, first + 1, first);
        }
        m.gain = 1;
        if (j % 24 === 23) yield;
      }
    }
    const patches = [
      [-1.04, -0.413, 0.164, 175, 1],
      [-0.946, -0.303, 0.109, 117, 0],
      [-0.758, -0.658, 0.138, 199, 1],
      [-0.691, -0.81, 0.222, 226, 1],
      [-0.624, -0.78, 0.155, 182, 0],
      [-0.566, -0.645, 0.092, 90, 0],
      [0.965, 0.349, 0.303, 425, 1],
      [1.12, 0.548, 0.218, 407, 0],
      [1.235, 0.51, 0.251, 342, 1],
      [0.846, 0.264, 0.184, 212, 1],
      [0.735, 0.344, 0.116, 123, 0],
      [0.749, -0.301, 0.257, 281, 1],
      [0.638, -0.376, 0.123, 167, 0],
      [0.52, -0.526, 0.084, 109, 1],
      [0.91, -0.8, 0.35, 359, 1],
      [0.724, -0.809, 0.286, 291, 0],
      [1.506, 0.954, 0.181, 247, 1],
      [1.75, 1.267, 0.266, 298, 0],
      [2.117, 1.766, 0.222, 316, 0],
      [2.46, 1.946, 0.195, 173, 1]
    ];
    for (const params of patches) yield* patch(...params);
    for (let i = 0; i < 56; i++) {
      const x = mix(-1.72, 2.72, rand()),
        z = mix(-1.24, edge(x) - 0.31, rand());
      if (hypot(x, z) < 0.49) continue;
      yield* patch(x, z, 0.042 + rand() * 0.069, 18 + floor(rand() * 28), rand() > 0.5);
    }
  }
  // Hooded field lamp with a low cylindrical diffuser, rubber bottom,
  // three upright guards and a wire loop folded against the top.
  function nightLight(m) {
    const p = T.rig.lamp;
    const { black, charcoal, rubber, steel, ruby } = T.paints;
    m.start('Observing lamp');
    m.sleeve(p, Y, -0.064, -0.043, 0.0362, rubber, 48, 0.00193);
    m.sleeve(p, Y, -0.049, -0.013, 0.0326, charcoal, 84, 0.0023, 0, { ribs: 28, depth: 0.00073 });
    m.sleeve(p, Y, -0.018, -0.014, 0.035, steel, 64, 0.0008);
    m.sleeve(p, Y, -0.015, 0.021, 0.0298, ruby, 80, 0.0023);
    m.turn(
      p,
      Y,
      [
        [0.018, 0.0299],
        [0.017, 0.0363],
        [0.017, 0.0391],
        [0.019, 0.0402],
        [0.021, 0.04],
        [0.025, 0.033],
        [0.029, 0.031],
        [0.033, 0.03],
        [0.034, 0.028],
        [0.034, 0]
      ],
      black,
      64
    );
    m.sleeve(p, Y, 0.032, 0.037, 0.028, rubber, 60, 0.0012);
    m.sleeve(p, Y, 0.035, 0.043, 0.0107, steel, 40, 0.0018);
    m.sleeve(p, Y, 0.042, 0.045, 0.0082, rubber, 40, 0.00079);
    for (let j = 0; j < 3; j++) {
      const a = 0.8 + (tau * j) / 3;
      const post = [cos(a), 0, sin(a)];
      m.sleeve(move(p, post, 0.03132), Y, -0.016, 0.021, 0.00165, black, 12, 0.00031);
    }
    const handle = [0.962, 0, 0.273];
    const hi = move(p, Y, 0.025);
    const mid = move(move(hi, Z, 0.018), Y, 0.05);
    m.cord(
      move(hi, handle, -0.03),
      move(mid, handle, -0.044),
      move(mid, handle, 0.044),
      move(hi, handle, 0.03),
      0.00136,
      steel
    );
  }
  T.shoreSteps = function* (m) {
    const rand = RNG(198771);
    yield* floorMesh(m);
    yield* shingle(m, rand);
    yield* blades(m, rand);
    nightLight(m);
    yield;
  };
  T.shore = (m) => {
    for (const step of T.shoreSteps(m)) {
      /* Identical geometry for the still renders. */
    }
  };
})();
;
/* material.js */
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
;
/* emulsion.js */
/* Thin-lens defocus for the moving shot. The fourth channel of each
   sample records the signed circle of confusion at the actual surface.
   Reflected highlights on the glass and collimated light through it
   have very different focal distances. Resolve the two separately. */
(() => {
  'use strict';
  const T = window.Tekapo;
  const shader = `#version 300 es
  precision highp float;
  in vec2 uv;
  out vec4 finalPixel;
  uniform sampler2D exposure,imageA,imageB;
  uniform vec3 archive;
  uniform vec4 imageARect,imageBRect;
  ${T.grain}
  ${T.viewSource}
  ${T.optics}

  float circle(float z){return dusk>0.?0.:(z-.5)*.093*viewport.y;}
  vec3 resolve(vec4 center) {
    float z=circle(center.a);
    float radius=min(abs(z), .045*viewport.y);
    if(radius<.47) return center.rgb;
    // Fibonacci disk. Require the blur disks of the picked background
    // samples to cover the optical centre. This keeps the in-focus
    // silhouette of the focuser out of the defocused water.
    float level=max(.0,log2(radius*.203));
    vec2 d=vec2(.83205,.55470);
    mat2 golden=mat2(-.737369,.67549,-.67549,-.737369);
    vec3 total=center.rgb*center.rgb;
    float n=1.;
    for(int k=0;k<32;k++){
      float r=sqrt((.39+float(k))*.03125);
      vec2 xy=uv+d*(radius*r)/viewport;
      vec4 qr=textureLod(exposure,xy,level);
      float reach=circle(qr.a);
      float cover=smoothstep(-.85,.93,abs(reach)-r*radius);
      float same=z>0.?smoothstep(.0,.94,reach):1.;
      float importance=cover*same;
      total+=qr.rgb*qr.rgb*importance;n+=importance;
      d=golden*d;
    }
    return mix(center.rgb,sqrt(total/n),smoothstep(.47,1.92,radius));
  }
  // The entire image passes through the same optical response. The
  // flashed highlights on the metal must not look sharper than snow.
  vec3 response(vec3 focus,float z) {
    float d=clamp(.00062*min(viewport.x,viewport.y),.58,1.85);
    vec2 q=d/viewport;
    vec2 b=vec2(q.x,-q.y);
    vec3 a=textureLod(exposure,uv+q,0.).rgb;
    vec3 c=textureLod(exposure,uv-q,0.).rgb;
    vec3 g=textureLod(exposure,uv+b,0.).rgb;
    vec3 h=textureLod(exposure,uv-b,0.).rgb;
    vec3 tint=sqrt(.25*(a*a+c*c+g*g+h*h));
    float resolved=(1.-smoothstep(1.,2.13,abs(circle(z))));
    float amount=mix(.426,.161,smoothstep(.28,.608,progress));
    return mix(focus,tint,amount*resolved);
  }
  // Register the lake in the paper print with the angular panorama.
  // The camera picks up the *same* mountain at the same point on the
  // snowline, including on a narrow screen. The high sky goes blue first.
  vec3 evening(vec3 night) {
    vec2 source=vec2(2000.,1335.);
    float gate=1.014*max(viewport.x/source.x,viewport.y/source.y);
    vec2 printUV=(vec2(uv.x,1.-uv.y)-.5)*viewport/(source*gate)+.5;
    float time=mix(1.-dusk,smoothstep(0.,.962,1.-dusk),.42);
    vec2 sky=orientation(sightline(uv));
    float u=(sky.x+.204)*.629+.495;
    vec2 hill=vec2(u,(815.35-31.47*u)/1335.-1.035*sky.y);
    float parallax=smoothstep(.0,.729,time);
    vec2 p=mix(printUV,hill,parallax);
    float ridge=(512.+255.*textureLod(edgeOfSnow,vec2(p.x,.5),0.).r)/1335.;
    vec2 trim=min(p,1.-p);
    float margin=min(trim.x,trim.y);
    vec2 st=.5-abs(abs(p-.5)-.5);
    st=mix(p,.5+sign(p-.5)*st,step(margin,0.));
    vec3 day=textureLod(rangePlate,st,0.).rgb;
    float snow=1.-smoothstep(ridge-.004,ridge+.009,p.y);
    float air=.552-p.y;
    float reflected=(p.y-.61)*1.57;
    float high=clamp(max(air,reflected)*2.06,0.,1.);
    float afterglow=pow(max(0.,1.-high),4.2);
    float clouds=smoothstep(.0,.976,time+.38*high*time);
    vec3 blue=vec3(.146,.215,.434);
    vec3 pink=vec3(.642,.336,.325);
    vec3 remaining=mix(blue,pink,afterglow);
    float colour=smoothstep(.0,.622,clouds);
    float clean=smoothstep(.079,.614,luminance(day));
    vec3 sunset=mix(day,day*remaining*(.96+.36*clean),colour);
    float interval=clamp(time*1.24-.312*smoothstep(.18,.86,afterglow)*(1.-time),0.,1.);
    sunset*=1.-.527*interval;
    float lift=max(.0,.976*interval+.094*high-.098*(1.-snow));
    float autumn=smoothstep(.115,1.,lift);
    float bound=smoothstep(.0,.092,margin);
    float fade=mix(autumn,1.,(1.-bound)*smoothstep(.0,.676,time));
    return mix(mix(sunset,night,fade),night,smoothstep(.81,1.,time));
  }
  void main() {
    vec4 raw=textureLod(exposure,uv,0.);
    vec3 c=response(resolve(raw),raw.a);
    vec3 glow=textureLod(exposure,uv,3.28).rgb;
    vec3 broad=textureLod(exposure,uv,5.11).rgb;
    c+=max(vec3(0.),glow-.137)*.059;
    c+=max(vec3(0.),broad-.118)*.048;
    c+=max(vec3(0.),broad-c)*vec3(.061,.052,.047);
    float approach=smoothstep(.09,.432,progress);
    float intimate=smoothstep(.409,.644,progress);
    float sealed=(1.-smoothstep(.0233,.0585,eyeDistance))*smoothstep(.63,.813,progress);
    // Dark adaptation. Pull back the broad glow in the landscape but
    // keep tiny pinpoints and the red diffuser distinct in the shadows.
    float light=max(c.r,max(c.g,c.b));
    float red=smoothstep(.06,.34,c.r-c.b);
    vec2 spill=max(vec2(0.),vec2(glow.r-glow.b,broad.r-broad.b)-.046);
    c+=vec3(1.,.087,.023)*dot(spill,vec2(.296,.158));
    float keep=smoothstep(.318,.805,light);
    float shore=mix(.663,.885,keep);
    shore=mix(shore,1.01,red);
    float exposureBias=mix(shore,1.621,.34*approach+.66*intimate);
    exposureBias=mix(exposureBias,.926,sealed);
    c*=exposureBias*vec3(1.009,1.025,1.011);
    float weight=smoothstep(.05,.38,luminance(c));
    c=mix(vec3(luminance(c)),c,.895+.149*weight+.081*red);
    c/=1.+max(c-.347,.0)*.42;
    float radial=length((uv-.5)*vec2(1.,.894));
    c*=1.-.247*radial*radial;
    c*=1.-sealed*.585;
    float grain=seed(floor(gl_FragCoord.xy))-.5;
    // Leave the observer in the dark. In particular there is no exposure
    // lift or reverse camera move between M24 and the first photograph.
    c*=1.-.76*archive.x;
    vec3 transmitted=lightThrough(uv);
    c=sqrt(c*c+transmitted*transmitted);
    c+=grain*mix(.0134,.0098,smoothstep(.53,1.,progress));
    // At time zero the blur radius is negligible. Its channel now
    // carries coverage of the solid foreground, leaving the telescope
    // opaque even against the last sunlight. The camera comes to rest
    // before eye relief and depth of field take over.
    if(dusk>0.) {
      vec3 duskColour=evening(c);
      float shore=smoothstep(.041,.436,raw.a);
      vec3 rock=c*mix(vec3(1.),vec3(2.96,2.46,2.29),smoothstep(.135,.85,dusk));
      c=mix(duskColour,rock,shore);
    }
    finalPixel=vec4(max(.0,c.r),max(.0,c.g),max(.0,c.b),1.);
  }`;

  function lens({ gl, compile, fullScreen, use, loadPrints }) {
    const program = compile(fullScreen, shader);
    const drawBuffer = gl.createFramebuffer();
    const copy = gl.createFramebuffer();
    const colour = gl.createRenderbuffer(),
      depth = gl.createRenderbuffer();
    const result = gl.createTexture();
    let w = 0,
      h = 0,
      ready = false;
    const levels = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA8, gl.SAMPLES);
    const samples = levels?.find((n) => n > 0 && n <= 4) || 0;
    function prepare(width, height) {
      w = width;
      h = height;
      gl.activeTexture(gl.TEXTURE0 + 12);
      gl.bindTexture(gl.TEXTURE_2D, result);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, copy);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, result, 0);
      const valid = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, drawBuffer);
      for (const [buffer, type, attachment] of [
        [colour, gl.RGBA8, gl.COLOR_ATTACHMENT0],
        [depth, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]
      ]) {
        gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
        gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, type, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, attachment, gl.RENDERBUFFER, buffer);
      }
      gl.bindRenderbuffer(gl.RENDERBUFFER, null);
      ready = valid && gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    function begin(width, height) {
      if (w !== width || h !== height) prepare(width, height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, ready ? drawBuffer : null);
    }
    function end(cam) {
      if (!ready) return;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, drawBuffer);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, copy);
      gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.activeTexture(gl.TEXTURE0 + 12);
      gl.bindTexture(gl.TEXTURE_2D, result);
      gl.generateMipmap(gl.TEXTURE_2D);
      present(cam);
    }
    function present(cam) {
      gl.activeTexture(gl.TEXTURE0 + 12);
      gl.bindTexture(gl.TEXTURE_2D, result);
      gl.viewport(0, 0, w, h);
      gl.bindVertexArray(null);
      gl.disable(gl.DEPTH_TEST);
      use(program, cam);
      loadPrints(program.u, cam);
      gl.uniform1i(program.u.exposure, 12);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function close() {
      gl.deleteTexture(result);
      gl.deleteFramebuffer(drawBuffer);
      gl.deleteFramebuffer(copy);
      gl.deleteRenderbuffer(colour);
      gl.deleteRenderbuffer(depth);
      program.clear();
    }
    return {
      begin,
      end,
      present,
      get cached() {
        return ready;
      },
      close,
      ready: program.ready
    };
  }
  T.lens = lens;
})();
;
/* view.js */
/* Local scene, one colour pipeline. All lens coordinates and the far
   landscape use the same camera and viewport. */
(() => {
  'use strict';
  const T = window.Tekapo;
  // Resume after a paint, so preparation cannot monopolise the first
  // wheel gesture. A hidden document must still be able to finish loading.
  const yieldFrame = () =>
    new Promise((resolve) => {
      if (document.hidden) setTimeout(resolve, 0);
      else requestAnimationFrame(() => setTimeout(resolve, 0));
    });
  T.yieldFrame = yieldFrame;
  const fullScreen = `#version 300 es
    precision highp float;
    out vec2 uv;
    void main(){
      uv=vec2(float((gl_VertexID << 1) & 2),float(gl_VertexID & 2));
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }
  `;

  function build(gl, vertex, fragment, parallel) {
    const program = gl.createProgram();
    const shaders = [];
    for (const [kind, src] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment]
    ]) {
      const s = gl.createShader(kind);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(program, s);
      shaders.push(s);
    }
    gl.linkProgram(program);
    const u = {};
    const ready = (async () => {
      await yieldFrame();
      // Query link status only after the driver has finished. Reading a
      // shader's COMPILE_STATUS immediately forces a synchronous wait.
      if (parallel) {
        while (!gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
          if (gl.isContextLost()) throw Error('Lake context was lost');
          await yieldFrame();
        }
      }
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const message =
          gl.getProgramInfoLog(program) || shaders.map((s) => gl.getShaderInfoLog(s)).join('\n');
        gl.deleteProgram(program);
        throw Error('Lake program: ' + message);
      }
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const name = gl.getActiveUniform(program, i).name;
        u[name] = gl.getUniformLocation(program, name);
      }
    })().finally(() => shaders.forEach((s) => gl.deleteShader(s)));
    // A later phase owns the rejection, including context loss while
    // textures are decoding in parallel.
    ready.catch(() => {});
    return {
      program,
      u,
      ready,
      clear() {
        gl.deleteProgram(program);
      }
    };
  }

  let pixelWorkerUnavailable = false;
  function pixelDecoder(limit) {
    // WebKit still converts a decoded ImageBitmap synchronously during a
    // DOM-source texture upload. Do that exact RGBA conversion off-thread;
    // the ordinary byte-buffer upload below then stays short during a swipe.
    const ua = navigator.userAgent;
    if (
      pixelWorkerUnavailable ||
      !/AppleWebKit/.test(ua) ||
      /(?:Chrome|Chromium|Edg)\//.test(ua) ||
      !window.Worker ||
      !window.OffscreenCanvas ||
      !window.createImageBitmap
    )
      return null;
    let worker,
      url,
      serial = 0,
      closed = false,
      watchdog;
    // Slow image transfers do not spend this budget. Only time actual
    // conversion requests, and fall back if the worker stops answering.
    const rearm = () => {
      clearTimeout(watchdog);
      if (!closed && pending.size)
        watchdog = setTimeout(() => {
          pixelWorkerUnavailable = true;
          close();
        }, 2200);
    };
    const pending = new Map();
    function close() {
      if (closed) return;
      closed = true;
      clearTimeout(watchdog);
      worker?.terminate();
      if (url) URL.revokeObjectURL(url);
      for (const resolve of pending.values()) resolve(null);
      pending.clear();
    }
    try {
      url = URL.createObjectURL(
        new Blob(
          [
            `onmessage = async ({data}) => {
        let image;
        try {
          image = await createImageBitmap(data.blob);
          const scale = Math.min(1, data.limit / Math.max(image.width, image.height));
          const width = Math.max(1, Math.round(image.width * scale));
          const height = Math.max(1, Math.round(image.height * scale));
          const canvas = new OffscreenCanvas(width, height);
          const context = canvas.getContext('2d', {willReadFrequently: true});
          context.imageSmoothingQuality = 'high';
          context.drawImage(image, 0, 0, width, height);
          const pixels = context.getImageData(0, 0, width, height);
          canvas.width = canvas.height = 1;
          postMessage({id: data.id, width, height, bytes: pixels.data}, [pixels.data.buffer]);
        } catch { postMessage({id: data.id}); }
        finally { image?.close(); }
      };`
          ],
          { type: 'text/javascript' }
        )
      );
      worker = new Worker(url);
      worker.onmessage = ({ data }) => {
        const resolve = pending.get(data.id);
        if (!resolve) return;
        pending.delete(data.id);
        rearm();
        resolve(
          data.bytes
            ? {
                width: data.width,
                height: data.height,
                bytes: data.bytes,
                close() {
                  this.bytes = null;
                }
              }
            : null
        );
      };
      worker.onmessageerror = worker.onerror = (event) => {
        event.preventDefault();
        pixelWorkerUnavailable = true;
        close();
      };
    } catch {
      pixelWorkerUnavailable = true;
      close();
      return null;
    }
    return {
      read(blob) {
        if (closed) return Promise.resolve(null);
        return new Promise((resolve) => {
          const id = ++serial;
          pending.set(id, resolve);
          try {
            worker.postMessage({ id, blob, limit });
            if (pending.size === 1) rearm();
          } catch {
            pending.delete(id);
            resolve(null);
          }
        });
      },
      close
    };
  }
  async function photograph(file, resolve, decoder) {
    if (window.createImageBitmap) {
      try {
        const response = await fetch(resolve(file));
        if (!response.ok) throw Error('Missing lake photograph');
        const blob = await response.blob();
        const pixels = await decoder?.read(blob);
        return pixels || (await createImageBitmap(blob));
      } catch {
        // A local browser can disallow fetch for file URLs.
      }
    }
    const img = new Image();
    img.decoding = 'async';
    img.fetchPriority = 'high';
    img.src = resolve(file);
    await img.decode();
    return img;
  }
  function texture(gl, unit, src, profile = false) {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (profile) {
      const heights = Uint8Array.from(atob(src.height), (c) => c.charCodeAt(0));
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, src.w, 1, 0, gl.RED, gl.UNSIGNED_BYTE, heights);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    } else if (src.bytes) {
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        src.mono ? gl.R8 : gl.RGBA8,
        src.width,
        src.height,
        0,
        src.mono ? gl.RED : gl.RGBA,
        gl.UNSIGNED_BYTE,
        src.bytes
      );
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.generateMipmap(gl.TEXTURE_2D);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, profile ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR);
    return tex;
  }
  async function create(canvas, resolve, options = {}) {
    if (await T.graphics?.probe()) {
      T.report = { photographic: true, reason: 'software-renderer' };
      return null;
    }
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      failIfMajorPerformanceCaveat: true,
      // The actual scene is multisampled by the lens. The final
      // context receives one full-screen resolve.
      antialias: !T.lens,
      depth: true,
      stencil: false,
      premultipliedAlpha: true
    });
    if (!gl) return null;
    // CPU rasterisers can expose WebGL 2 yet take seconds per optical
    // frame. Keep the real lake, rendered M24 eyepiece and all photographs
    // available through the existing still path instead of blocking scroll.
    if (T.graphics?.remember(gl)) {
      T.report = { photographic: true, reason: 'software-renderer' };
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return null;
    }
    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    const limit = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
    // Archives can also run on hardware with a 2048-pixel limit.
    // Resolve an oversized source once on such devices.
    function fit(img) {
      if (!img.width || !img.height || img.bytes || Math.max(img.width, img.height) <= limit) return img;
      const scale = limit / Math.max(img.width, img.height);
      const copy = document.createElement('canvas');
      copy.width = Math.max(1, Math.round(img.width * scale));
      copy.height = Math.max(1, Math.round(img.height * scale));
      const c = copy.getContext('2d');
      c.imageSmoothingQuality = 'high';
      c.drawImage(img, 0, 0, copy.width, copy.height);
      return copy;
    }
    const compact = options.web && (limit < 4096 || options.compact);
    const sky = compact ? 'art/proof/' : 'art/light/';
    // Confirm a working context before transferring the telescope bake.
    const decoder = pixelDecoder(limit);
    let sources = [
      photograph('assets/astro/astro-02.webp', resolve, decoder),
      photograph(T.ridge.source, resolve, decoder),
      photograph(sky + 'm24.webp', resolve, decoder),
      photograph(sky + 'sky-dome.webp', resolve, decoder),
      photograph(T.spur.source, resolve, decoder),
      options.lightMap?.(compact)
    ];
    const ready = Promise.all(sources);
    ready.catch(() => {}); // Each source is awaited below, including failures.
    if (!decoder) sources = await ready;
    const plates = new Map();
    function plate(name, img, profile) {
      const number = plates.size,
        map = texture(gl, number, profile ? img : fit(img), profile);
      plates.set(name, { number, map });
    }
    try {
      // Keep the same texture units, but transfer early decoded plates
      // while the worker prepares the larger sky and M24 images.
      for (const [name, pending, profile] of [
        ['stars', sources[0]],
        ['rangePlate', sources[1]],
        ['edgeOfSnow', T.ridge, true],
        ['cluster', sources[2]],
        ['nightDome', sources[3]],
        ['spurPlate', sources[4]],
        ['edgeOfSpur', T.spur, true]
      ]) {
        const source = await pending;
        try {
          plate(name, source, profile);
        } finally {
          source?.close?.();
        }
        await yieldFrame();
      }
      await ready;
    } catch (error) {
      for (const { map } of plates.values()) gl.deleteTexture(map);
      throw error;
    } finally {
      // This worker belongs only to the five landscape / optical plates.
      // No worker or additional decoded image remains after preparation.
      decoder?.close();
    }

    let width = 0,
      height = 0;
    function setSize(w, h, pixelRatio = 1) {
      // Four samples of colour and depth are retained per pixel.
      // Avoid large invisible buffers on ultra-wide and Retina screens.
      pixelRatio = Math.min(pixelRatio, limit / Math.max(w, h), Math.sqrt(3380000 / (w * h)));
      width = Math.max(1, Math.round(w * pixelRatio));
      height = Math.max(1, Math.round(h * pixelRatio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    }
    function use(shader, cam) {
      const { program, u } = shader;
      gl.useProgram(program);
      if (u.station) gl.uniform3fv(u.station, cam.origin);
      if (u.forward) gl.uniform3fv(u.forward, cam.forward);
      if (u.east) gl.uniform3fv(u.east, cam.right);
      if (u.zenith) gl.uniform3fv(u.zenith, cam.up);
      if (u.viewProjection) gl.uniformMatrix4fv(u.viewProjection, false, cam.VP);
      if (u.field) gl.uniform4fv(u.field, cam.ray);
      if (u.viewport) gl.uniform2f(u.viewport, width, height);
      if (u.progress) gl.uniform1f(u.progress, cam.t);
      if (u.dusk) gl.uniform1f(u.dusk, cam.dusk || 0);
      if (u.portrait) gl.uniform1f(u.portrait, cam.upright);
      if (u.eyePoint) gl.uniform3fv(u.eyePoint, cam.pupil);
      if (u.eyeDistance) gl.uniform1f(u.eyeDistance, cam.dist);
      for (const [name, { number, map }] of plates) {
        if (!u[name]) continue;
        gl.activeTexture(gl.TEXTURE0 + number);
        gl.bindTexture(gl.TEXTURE_2D, map);
        gl.uniform1i(u[name], number);
      }
    }
    const compile = (vertex, fragment) => build(gl, vertex, fragment, parallel);
    // A filtered reflection of the very sky seen through this camera.
    // Keep the mip levels so a rough casting, a polished bezel and an
    // out-of-focus reflection can integrate different solid angles.
    async function hemisphere() {
      const size = compact ? 1024 : 2048,
        number = plates.size;
      const map = gl.createTexture();
      const target = gl.createFramebuffer();
      const light = compile(fullScreen, T.panorama);
      await light.ready;
      gl.activeTexture(gl.TEXTURE0 + number);
      gl.bindTexture(gl.TEXTURE_2D, map);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size / 2, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
        throw Error('Missing environment texture');
      gl.viewport(0, 0, size, size / 2);
      gl.disable(gl.DEPTH_TEST);
      use(light, T.camera(0, 2));
      if (light.u.viewport) gl.uniform2f(light.u.viewport, size, size / 2);
      if (light.u.field) gl.uniform4f(light.u.field, 0.5, 0.5, 2 * Math.PI, Math.PI);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.activeTexture(gl.TEXTURE0 + number);
      gl.bindTexture(gl.TEXTURE_2D, map);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.deleteFramebuffer(target);
      light.clear();
      plates.set('panorama', { number, map });
    }
    await hemisphere();
    // Two physical slots, current and incoming. Only swap in decoded
    // prints. The active textures are distinct from the simulation.
    const prints = [null, null];
    const printDecoders = new Set();
    let released = false;
    async function prepare(img, signal) {
      if (!window.createImageBitmap || released || signal?.aborted) return img;
      try {
        const response = await fetch(img.currentSrc || img.src);
        if (!response.ok) return img;
        const blob = await response.blob();
        if (released || signal?.aborted) return img;
        // Small previews already upload within a frame; do not start a
        // conversion worker until the full-resolution photograph arrives.
        const pixelCount = (img.naturalWidth || img.width) * (img.naturalHeight || img.height);
        if (pixelCount <= 1048576) return await createImageBitmap(blob);
        const decoder = pixelDecoder(limit);
        if (!decoder) return await createImageBitmap(blob);
        const cancel = () => decoder.close();
        printDecoders.add(decoder);
        signal?.addEventListener('abort', cancel, { once: true });
        try {
          const pixels = await decoder.read(blob);
          if (released || signal?.aborted) {
            pixels?.close();
            return img;
          }
          return pixels || (await createImageBitmap(blob));
        } finally {
          // The selection signal also ends conversion when a new picture
          // wins or the observer leaves. No worker or RGBA cache is kept.
          signal?.removeEventListener('abort', cancel);
          decoder.close();
          printDecoders.delete(decoder);
        }
      } catch {
        return img;
      }
    }
    function place(slot, img, prepared = img) {
      if (prints[slot]?.src === img) return;
      const map = texture(gl, 13 + slot, fit(prepared));
      if (prints[slot]) gl.deleteTexture(prints[slot].map);
      prints[slot] = { map, src: img };
    }
    function loadPrints(u, cam) {
      if (!u.archive) return;
      const pair = cam.pair;
      gl.uniform3f(u.archive, pair?.album || 0, pair?.mix || 0, pair?.blur || 0);
      for (let j = 0; j < 2; j++) {
        const key = j ? 'imageB' : 'imageA';
        const sample = j ? pair?.to : pair?.from;
        const slot = sample?.slot ?? 0;
        const id = prints[slot];
        if (id) {
          gl.activeTexture(gl.TEXTURE0 + 13 + slot);
          gl.bindTexture(gl.TEXTURE_2D, id.map);
        }
        gl.uniform1i(u[key], id ? 13 + slot : plates.get('cluster').number);
        gl.uniform4fv(u[key + 'Rect'], sample?.rect || [0, 0, 1, 1]);
      }
    }
    const horizon = compile(fullScreen, T.landProgram);
    const layers = [];
    const context = { gl, plate, compile, use, resolve, fullScreen, loadPrints };
    if (T.fabricate) layers.push(await T.fabricate(context));
    const lens = T.lens?.(context);
    await Promise.all([horizon.ready, lens?.ready]);
    function expose(cam) {
      lens?.begin(width, height);
      gl.viewport(0, 0, width, height);
      gl.clearColor(0.012, 0.026, 0.04, 1);
      gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
      gl.disable(gl.BLEND);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(null);
      use(horizon, cam);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST);
      for (const layer of layers) layer.draw(cam);
      gl.bindVertexArray(null);
      lens?.end(cam);
    }
    let lastView,
      lastWidth = 0,
      lastHeight = 0;
    function draw(t, landing, look, pair, dusk = 0) {
      const cam = T.camera(t, width / height, landing, look, dusk);
      cam.dusk = dusk;
      cam.pair = pair;
      // The background, camera and glass geometry are independent of
      // the album. At a fixed eye position update just the optical pass.
      if (
        lens?.cached &&
        lastView &&
        width === lastWidth &&
        height === lastHeight &&
        t === lastView.t &&
        dusk === lastView.dusk &&
        cam.VP.every((n, i) => n === lastView.VP[i]) &&
        cam.pupil.every((n, i) => n === lastView.pupil[i])
      ) {
        lens.present(cam);
      } else {
        expose(cam);
        lastView = cam;
        lastWidth = width;
        lastHeight = height;
      }
      return cam;
    }
    function close() {
      released = true;
      for (const decoder of printDecoders) decoder.close();
      printDecoders.clear();
      for (const layer of layers) layer.close();
      for (const slide of prints) if (slide) gl.deleteTexture(slide.map);
      for (const { map } of plates.values()) gl.deleteTexture(map);
      lens?.close();
      horizon.clear();
      canvas.width = canvas.height = 1;
    }
    return { setSize, draw, expose, prepare, place, close };
  }
  T.create = create;
})();
