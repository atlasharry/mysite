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
