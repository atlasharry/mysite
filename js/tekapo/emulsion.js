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
