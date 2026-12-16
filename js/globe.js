/* A terrestrial globe and a printed plate share a 2:1 projection and
   a single registered elevation field. The depths and vertical scale
   are interpreted as relief on a small instrument. Not for navigation. */
(() => {
  'use strict';
  const { PI, abs, min, max, sin, cos, sqrt, round, exp } = Math;
  const RAD = PI / 180;
  const clamp = (x, a = 0, b = 1) => max(a, min(b, x));
  const smooth = (a, b, x) => {
    const k = clamp((x - a) / (b - a));
    return k * k * (3 - 2 * k);
  };
  const mix = (a, b, k) => a + (b - a) * k;
  const eye = 7.6;
  const segments = 240,
    rows = 120;

  const vertex = `#version 300 es
  precision highp float;
  uniform vec4 stage;
  uniform mat3 rotation,instrumentRotation;
  uniform highp int instrument;
  uniform float curve;
  uniform highp sampler2D atlas;
  uniform highp sampler2D previous;
  uniform float refinement;
  uniform highp int pass;
  uniform float exaggeration;
  out vec2 uv;
  out vec3 dir;
  out vec3 east;
  out vec3 site;
  const float PI=3.141592653589793;
  const float eye=${eye};
  const int C=${segments},R=${rows};

  void main(){
    if(pass==0){
      uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(2.*uv-1.,.962,1.);
      dir=site=east=vec3(0.);
      return;
    }

    if(pass>1){
      // A bevel around the meridian, and two turned polar bearings.
      int j=gl_VertexID>>1;
      int section=j/321;
      int crossStep=section+(gl_VertexID&1);
      int raw=j%321;
      int index=(section&1)==0 ? raw : 320-raw;
      float a=float(index)/320.;
      vec3 p,normal;
      if(pass==2){
        float arc= (instrument==2 || instrument==5) ? PI : 2.*PI;
        float direction=instrument==5?-1.:1.;
        float theta=direction*a*arc;
        vec3 outer=vec3(-sin(theta),cos(theta),0.);
        vec3 face=vec3(0.,0.,1.);
        float ring=instrument==3?1.112:1.094;
        float breadth=instrument==3?.0065:instrument==4?.014:.0316;
        vec2 profile[9]=vec2[](
            vec2(-1.,-.54),vec2(-1.,.44),vec2(-.85,.71),vec2(-.71,.748),
            vec2(.71,.748),vec2(.86,.71),vec2(1.,.44),vec2(1.,-.54),vec2(-1.,-.54));
        vec2 norm[9]=vec2[](
            vec2(-1.,0.),vec2(-.87,.34),vec2(-.32,.85),vec2(-.032,1.),
            vec2(.03,1.),vec2(.53,.77),vec2(.91,.28),vec2(.95,-.125),vec2(-.5,-.7));
        vec2 xy=profile[crossStep];
        vec2 slope=norm[crossStep];
        p=outer*(ring+xy.x*breadth)+face*xy.y*breadth;
        normal=normalize(outer*slope.x+face*slope.y);
        uv=vec2(xy.x,theta/PI);
        east=outer;
      }else{
        float angle=a*PI*2.;
        vec3 outwards=vec3(cos(angle),0.,sin(angle));
        float side=pass==3?1.:-1.;
        vec3 up=vec3(0.,side,0.);
        float h[14]=float[](.955,.998,1.004,1.016,1.018,1.029,1.036,1.093,1.127,1.131,1.146,1.154,1.166,1.17);
        float width[14]=float[](.053,.061,.065,.059,.041,.037,.025,.023,.026,.047,.046,.026,.021,.0);
        int left=max(0,crossStep-1),right=min(13,crossStep+1);
        float dy=h[right]-h[left];
        float dx=width[right]-width[left];
        p=outwards*width[crossStep]+up*h[crossStep];
        normal=normalize(outwards*dy-up*dx);
        east=outwards;
        uv=vec2(a,h[crossStep]);
      }
      site=instrumentRotation*p;
      dir=instrumentRotation*normal;
      float k=1.-site.z/eye;
      gl_Position=vec4(stage.xy*k+stage.zw*site.xy,-site.z/8.,k);
      return;
    }


    int pair=gl_VertexID>>1;
    int row=pair/(C+1);
    int x=pair%(C+1);
    int col=(row&1)==0?x:C-x;
    uv=vec2(float(col)/float(C),float(row+(gl_VertexID&1))/float(R));
    vec2 ll=(uv-.5)*vec2(2.*PI,-PI);
    float a=max(.0001,curve);
    // Curl the lines of latitude ahead of the seam. Preserve the
    // vertical extent so the map never pauses at a barrel shape.
    float poles=a+.9*a*(1.-a);
    vec2 bend=vec2(a,poles);
    vec2 k=cos(ll*bend),s=sin(ll*bend);
    vec3 unit=vec3(s.x*k.y,s.y,k.x*k.y);
    float h=textureLod(atlas,uv,1.4).r;
    if(refinement<1.)h=mix(textureLod(previous,uv,1.4).r,h,refinement);
    float relief=max(0.,(h-.651)*2.95);
    float lift=exaggeration*curve*(.0027*smoothstep(.48,.65,h)+.0147*relief*relief);
    vec3 point=(unit-vec3(0.,0.,1.))/a+vec3(0.,0.,a);
    point.y*=sin(.5*PI*a)/sin(.5*PI*poles);
    if(curve<.0008)point=vec3(ll,0.);
    site=rotation*(point+unit*lift);
    dir=rotation*unit;
    east=rotation*vec3(k.x,0.,-s.x);
    float d=1.-site.z/eye;
    gl_Position=vec4(stage.xy*d+stage.zw*site.xy,-site.z/8.,d);
  }`;
  const fragment = `#version 300 es
  precision highp float;
  uniform highp sampler2D atlas;
  uniform highp sampler2D previous;
  uniform float refinement;
  uniform highp int pass,instrument;
  uniform float curve,stroke,night,exaggeration,gloss,coverage,etch;
  uniform vec4 stage;
  uniform vec2 pixel,aim;
  in vec2 uv;
  in vec3 site;
  in vec3 dir;
  in vec3 east;
  out vec4 outColour;
  const float PI=3.141592653589793;

  float hash(vec2 p){
    vec3 t=fract(p.xyx*vec3(.1033,.1117,.1079));
    t+=dot(t,t.yzx+33.33);return fract((t.x+t.y)*t.z);
  }
  float groove(float x, float width){
    float slope=max(.00001,fwidth(x));
    float d=.5-abs(fract(x)-.5);
    return (1.-smoothstep(.0,width,d/slope))*(1.-smoothstep(.29,.72,slope));
  }
  float skyPanel(vec3 r,vec2 centre,vec2 size,float a,float soft){
    vec2 p=r.xy-centre;
    p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
    vec2 q=abs(p)-size;
    float dist=length(max(q,vec2(0.)))+min(0.,max(q.x,q.y));
    return (1.-smoothstep(-.5*soft,.5*soft,dist))*smoothstep(-.44,.12,r.z);
  }
  float surface(float f){return max(0.,(f-.634)*2.72)+smoothstep(.43,.68,f)*.073;}
  float heightAt(vec2 p){
    float h=texture(atlas,p).r;
    if(refinement<1.)h=mix(texture(previous,p).r,h,refinement);
    return h;
  }
  void main(){
    if(pass==0){
      vec2 p=(uv*2.-1.-stage.xy)/stage.zw;
      float c=smoothstep(.30,.96,curve);
      vec2 shadow=p-vec2(.158,-1.057);
      float d=dot(shadow*vec2(1.,3.67),shadow*vec2(1.,3.67));
      float s=.17*exp(-2.85*d);
      s+=.045*exp(-1.89*dot(p-vec2(.18,-.57),p-vec2(.18,-.57)));
      s+=.165*exp(-8.04*d);
      s*=(1.-smoothstep(.068,.188,-shadow.y));
      float opacity=s*c*mix(1.,1.5,night)*coverage;
      outColour=vec4(vec3(.042,.057,.054)*opacity,opacity);
      return;
    }
    vec3 n=normalize(dir);
    vec3 E=normalize(east);
    vec3 N=normalize(cross(n,E));
    vec3 V=normalize(vec3(0.,0.,${eye})-site);

    if(pass>1){
      vec3 R=reflect(-V,n);
      vec3 L=normalize(vec3(-.58,.747,.6)+vec3(aim*.21,0.));
      float spec=pow(max(0.,dot(normalize(V+L),n)),33.);
      float edge=pow(1.-abs(dot(n,V)),3.);
      float viewY=R.y*.77+.44*R.x+.36*R.z;
      float light=.35+.32*sin(13.*viewY)+.25*pow(max(.0,R.x),2.);
      light+=.41*skyPanel(R,vec2(-.3,.52),vec2(.44,.41),-.6,.16);
      light+=.31*skyPanel(R,vec2(.2,-.27),vec2(.59,.12),.26,.21);
      float day=.673+.23*dot(n,L);
      vec3 bronze=mix(vec3(.212,.119,.058),vec3(.97,.751,.44),clamp(day*light*1.23,0.,1.));
      if(pass==2){
        float degrees=uv.y*180.;
        float t=groove(degrees/10.,.79*stroke)*step(-.66,uv.x)*step(uv.x,.54);
        t=max(t,groove(degrees/2.,.64*stroke)*step(-.69,uv.x)*step(uv.x,-.15));
        if(instrument==3||instrument==4)t=0.;
        float lines=1.-smoothstep(.0,.16,abs(uv.x-.58));
        bronze=mix(bronze,vec3(.151,.112,.078),.78*t);
        bronze+=lines*.074;
      }
      bronze+=vec3(.395,.485,.551)*edge+vec3(.52,.51,.472)*spec;
      bronze+=.072*(hash(floor(uv*vec2(61.,1486.)))-.5);
      float opacity=coverage*smoothstep(.73,.934,curve);
      outColour=vec4(bronze*opacity,opacity);
      return;
    }


    float v=dot(n,V);

    float pressed=1.-smoothstep(.014,.26,curve);
    vec2 scale=clamp(max(abs(dFdx(uv)),abs(dFdy(uv))),pixel,3.25*pixel);
    float h=heightAt(uv);
    float west=heightAt(uv-vec2(scale.x,0.));
    float eastward=heightAt(uv+vec2(scale.x,0.));
    float north=heightAt(uv-vec2(0.,scale.y));
    float south=heightAt(uv+vec2(0.,scale.y));
    float feather=clamp(fwidth(h)*.63,.013,.072);
    float ground=smoothstep(.50-feather,.50+feather,h);
    if(refinement<1.){
      float a=texture(previous,uv).r, b=texture(atlas,uv).r;
      float sa=clamp(.63*fwidth(a),.013,.072), sb=clamp(.63*fwidth(b),.013,.072);
      ground=mix(smoothstep(.5-sa,.5+sa,a),smoothstep(.5-sb,.5+sb,b),refinement);
    }
    float shore=max(0.,1.-abs(.5-h)*4.8);
    float ridge=clamp((h-.655)*2.9,0.,1.);
    float depth=clamp((.352-h)*3.12,0.,1.);
    vec2 slope=vec2(surface(west)-surface(eastward),surface(south)-surface(north));
    float edge=clamp(2.*length(slope)*(1.-smoothstep(.02,.46,ridge)),0.,1.);
    n=normalize(n+exaggeration*(slope.x*E+N*slope.y)*(.93+.55*ground)*smoothstep(.09,.49,v));
    vec3 L=normalize(vec3(-.646,.727,.67)+vec3(aim*.27,0.));
    float u=dot(n,L);
    float grazing=pow(1.-clamp(v,0.,1.),2.);
    vec3 r=reflect(-V,n);
    vec3 sources=vec3(
      skyPanel(r,vec2(-.5,.52)+aim*.21,vec2(.23,.364),-.37,.293),
      skyPanel(r,vec2(-.24,.59)+aim*.18,vec2(.54,.019),-.63,.084),
      skyPanel(r,vec2(.731,.26),vec2(.086,.79),.17,.19)
    );
    float glint=pow(max(0.,dot(n,normalize(L+V))),54.);
    float grain=smoothstep(.43,1.27,max(fwidth(uv.x)*4452.,fwidth(uv.y)*2226.));
    float paper=mix(.38*(hash(floor(gl_FragCoord.xy))-.5),hash(floor(uv*vec2(4452.,2226.)))-.5,grain);
    float line=max(groove(uv.x*24.,.83*stroke),groove(uv.y*12.,.83*stroke));
    float minor=max(groove(uv.x*72.,.58*stroke),groove(uv.y*36.,.58*stroke));
    float equator=1.-smoothstep(.0,1.37*stroke,abs(uv.y-.5)/max(.0001,fwidth(uv.y)));
    float fine=groove(uv.y*156.+8.*sin(uv.x*40.),.72);
    vec3 land,sea,peaks,graticule;
    float shine=.45, grid=.32, rough=.07;
    if(night<.5){
      land=vec3(.811,.763,.615);peaks=vec3(.897,.872,.822);
      sea=mix(vec3(.186,.389,.471),vec3(.063,.22,.316),depth);
      graticule=vec3(.835,.749,.546);
    }else{
      land=vec3(.79,.594,.304);peaks=vec3(1.,.915,.622);
      sea=mix(vec3(.147,.261,.338),vec3(.026,.091,.15),depth);
      graticule=vec3(.96,.743,.448);shine=1.28;grid=.56;
    }
    sea=mix(sea,sea*1.174,fine*.4*etch);
    land=mix(land,peaks,smoothstep(.14,.89,ridge));
    vec3 stamp=mix(sea,land,ground);
    stamp=mix(stamp,mix(graticule,sea*.46,ground),min(1.,grid*(line+.29*minor+equator))*etch);
    stamp*=1.-.23*shore*etch;
    stamp+=graticule*.087*edge;
    stamp+=paper*rough*mix(.54,.79,ground)*max(.34,1.-1.62*fwidth(uv.x)*182.);
    float scatter=smoothstep(-.635,.97,u);
    float bounce=.067*max(0.,-n.y);
    vec3 ambient=vec3(.247,.345,.397)+vec3(.854,.789,.714)*scatter+vec3(bounce);
    vec3 c=stamp*ambient;
    float reflection=.145*sources.x+.164*sources.y+.068*sources.z+.17*glint;
    c+=vec3(.99,.962,.865)*shine*gloss*reflection*(1.-.52*ground);
    c+=grazing*vec3(.213,.291,.325)*mix(.6,1.,shine);
    c+=vec3(.121,.17,.197)*max(0.,-u)*grazing;
    c=mix(c,stamp*(.93+.07*scatter),.77*pressed);
    if(v<0.)c=vec3(.34,.45,.476)*(.69+.2*u)+line*.058;
    outColour=vec4(c*coverage,coverage);
  }`;

  async function decode(field) {
    let binary;
    if (typeof Uint8Array.fromBase64 === 'function') binary = Uint8Array.fromBase64(field.values);
    else {
      const bytes = atob(field.values);
      binary = new Uint8Array(bytes.length);
      for (let i = 0; i < bytes.length; i++) binary[i] = bytes.charCodeAt(i);
    }
    const input = new Blob([binary]).stream().pipeThrough(new DecompressionStream('deflate'));
    const data = new Uint8Array(await new Response(input).arrayBuffer());
    if (data.length !== field.width * field.height) throw Error('Atlas size mismatch');
    for (let row = 0; row < data.length; row += field.width) {
      const end = row + field.width;
      for (let i = row + 1; i < end; i++) data[i] += data[i - 1];
    }
    return { data, width: field.width, height: field.height, readyAt: performance.now() };
  }

  // Rotate through longitude, elevation and the fixed angle of the axis.
  function orbit(longitude, latitude, roll) {
    const y = -longitude * RAD,
      p = latitude * RAD,
      a = roll * RAD;
    const xx = cos(y),
      xz = sin(y);
    const vx = sin(p) * sin(y),
      vy = cos(p),
      vz = -sin(p) * cos(y);
    const c = cos(a),
      s = sin(a);
    return new Float32Array([
      c * xx - s * vx,
      s * xx + c * vx,
      -vy * sin(y),
      -s * vy,
      c * vy,
      sin(p),
      c * xz - s * vz,
      s * xz + c * vz,
      vy * cos(y)
    ]);
  }

  function layout(w, h, state) {
    const t = state.t ?? 1,
      curve = smooth(0, 0.816, t),
      spin = state.frame ? smooth(0.34, 1, t) : smooth(0.536, 1, t);
    const roll = state.roll ?? -11.4;
    const rotation = orbit(state.lon * spin, state.lat * spin, roll * spin);
    const fit = state.density || min((w - 38) / 1000, (h - 35) / 420);
    const zoom = state.zoom || 1;
    const start = (fit * 1000) / (2 * PI);
    const radius = min(0.3915 * h, 0.439 * w) * (state.radius || 1);
    const open = 1 - smooth(0, 0.558, t);
    const magnification = Math.pow(zoom, open);
    const r = mix(start, radius, smooth(0.027, 0.967, t)) * magnification;
    const cx = w * 0.5 + (500 - (state.x ?? 500)) * fit * magnification * open;
    const cy = mix(
      h * 0.5 + (250 - (state.y ?? 240)) * fit * magnification * open,
      h * 0.477,
      smooth(0.0, 1, t)
    );
    // A separate renderer is used while the printed atlas is in the
    // visitor's hands. It has an off-centre principal point in the room.
    const view = { curve, cx, cy, r, rotation, w, h, t };
    if (state.frame) Object.assign(view, state.frame);
    return view;
  }
  function locate(view, lon, lat) {
    const x = sin(lon * RAD) * cos(lat * RAD),
      y = sin(lat * RAD),
      z = cos(lon * RAD) * cos(lat * RAD);
    const m = view.rotation;
    const X = x * m[0] + y * m[3] + z * m[6],
      Y = x * m[1] + y * m[4] + z * m[7],
      Z = x * m[2] + y * m[5] + z * m[8];
    const k = view.r / (1 - Z / eye);
    return { x: view.cx + k * X, y: view.cy - k * Y, z: Z, visible: Z > 1 / eye };
  }
  // Both views use the same physical pixel grid, including on a Retina
  // screen. The clock belongs to the terrain, never to a particular canvas.
  const softenMS = 960;
  function density() {
    return min(2, max(1.25, window.devicePixelRatio || 1));
  }
  async function make(canvas, field) {
    const graphics = window.StudioGraphics;
    if (graphics?.software) return null;
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      failIfMajorPerformanceCaveat: true,
      powerPreference: 'low-power'
    });
    if (!gl || field.width > gl.getParameter(gl.MAX_TEXTURE_SIZE)) return null;
    if (graphics?.remember(gl)) {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return null;
    }
    const program = await graphics.linked(gl, vertex, fragment);
    gl.useProgram(program);
    const names = [
      'atlas',
      'previous',
      'refinement',
      'stage',
      'rotation',
      'curve',
      'pixel',
      'aim',
      'pass',
      'coverage',
      'night',
      'stroke',
      'gloss',
      'exaggeration',
      'etch',
      'instrument',
      'instrumentRotation'
    ];
    const u = Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(program, n)]));
    let key = gl.createTexture(),
      previous = null,
      changedAt = 0;
    let pixel = [1 / field.width, 1 / field.height],
      oldPixel = pixel;
    function terrain(field, soften = false) {
      if (field.width > gl.getParameter(gl.MAX_TEXTURE_SIZE)) return false;
      if (previous) gl.deleteTexture(previous);
      previous = null;
      if (soften) {
        previous = key;
        oldPixel = pixel;
        key = gl.createTexture();
        changedAt = field.readyAt ?? performance.now();
      }
      pixel = [1 / field.width, 1 / field.height];
      gl.useProgram(program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, key);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.R8,
        field.width,
        field.height,
        0,
        gl.RED,
        gl.UNSIGNED_BYTE,
        field.data
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      return true;
    }
    terrain(field);
    gl.uniform1i(u.atlas, 0);
    gl.uniform1i(u.previous, 3);
    gl.clearColor(0, 0, 0, 0);
    let factor = 1,
      w = 1,
      h = 1;
    function resize(width, height, dpr) {
      w = width;
      h = height;
      factor = dpr || min(density(), sqrt(1750000 / (w * h)));
      const cw = max(1, round(w * factor)),
        ch = max(1, round(h * factor));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
        gl.viewport(0, 0, cw, ch);
      }
    }
    function draw(state) {
      const view = layout(state.printing?.w || w, state.printing?.h || h, state);
      const { curve, cx, cy, r, rotation } = view;
      const refinement =
        previous && !state.printing ? smooth(0, 1, (performance.now() - changedAt) / softenMS) : 1;
      if (previous && !state.printing && refinement === 1) {
        gl.deleteTexture(previous);
        previous = null;
      }
      gl.useProgram(program);
      gl.bindVertexArray(null);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, key);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, previous || key);
      gl.uniform1f(u.refinement, refinement);
      gl.uniform2f(u.pixel, mix(oldPixel[0], pixel[0], refinement), mix(oldPixel[1], pixel[1], refinement));
      gl.clear(state.overlay ? gl.DEPTH_BUFFER_BIT : gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (state.overlay) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      }
      gl.uniform4f(u.stage, (2 * cx) / view.w - 1, 1 - (2 * cy) / view.h, (2 * r) / view.w, (2 * r) / view.h);
      const ring = state.ring || 0;
      gl.uniform1i(u.instrument, ring);
      gl.uniformMatrix3fv(
        u.instrumentRotation,
        false,
        orbit(state.yaw || 0, state.swing ?? state.lat, state.roll ?? -11.4)
      );
      gl.uniformMatrix3fv(u.rotation, false, rotation);
      gl.uniform1f(u.curve, curve);
      gl.uniform1f(u.stroke, factor * (state.line ?? 1));
      gl.uniform1f(u.gloss, state.gloss ?? 1);
      gl.uniform1f(u.night, state.dark ? 1 : 0);
      gl.uniform1f(u.etch, state.etch ?? 1);
      gl.uniform1f(u.coverage, state.coverage ?? 1);
      gl.uniform1f(u.exaggeration, state.relief ?? 1);
      gl.uniform2f(u.aim, state.px || 0, state.py || 0);
      gl.uniform1i(u.pass, 0);
      gl.disable(gl.DEPTH_TEST);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.uniform1i(u.pass, 1);
      gl.enable(gl.DEPTH_TEST);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 2 * rows * (segments + 1));
      if (ring && curve > 0.735) {
        gl.uniform1i(u.pass, 2);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 2 * 8 * 321);
        if (ring !== 3) {
          gl.uniform1i(u.pass, 3);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 2 * 13 * 321);
          gl.uniform1i(u.pass, 4);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 2 * 13 * 321);
        }
      }
      if (state.overlay) gl.disable(gl.BLEND);
      return view;
    }
    function dispose() {
      gl.deleteTexture(key);
      if (previous) gl.deleteTexture(previous);
      gl.deleteProgram(program);
      canvas.width = canvas.height = 1;
    }
    return {
      draw,
      resize,
      dispose,
      terrain,
      get refining() {
        return !!previous;
      }
    };
  }

  // The raw array is independent of the page's language. Both the rendering
  // context and the field can survive a language switch.
  let terrain, shared;
  const atlasState = { mode: null, lon: null, lat: null, selected: null };
  function source() {
    if (window.ATLAS_FIELD) return Promise.resolve(window.ATLAS_FIELD);
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'art/relief.js';
      script.onload = () => {
        script.remove();
        resolve(window.ATLAS_FIELD);
      };
      script.onerror = () => {
        script.remove();
        reject(Error('No elevation field'));
      };
      document.head.append(script);
    });
  }
  function getTerrain() {
    if (!terrain)
      terrain = source()
        .then(decode)
        .catch((error) => {
          terrain = null;
          throw error;
        });
    return terrain;
  }
  const wrapped = (x) => ((((x + 180) % 360) + 360) % 360) - 180;

  function attach(map, actions) {
    const { prefers, say, t } = Print;
    const { journals, byId } = Book;
    const plate = map.closest('.map-plate'),
      buttonBar = plate.querySelector('.projection-switch');
    const trigger = buttonBar.querySelector('button');
    const original = map.getAttribute('aria-label');
    const instructions = say('旋转地球仪，拖动或使用方向键', 'Drag or use arrow keys to turn the globe');
    const shortcuts = plate.querySelector('.map-scale');
    const markers = map.querySelector('.world-pins');
    const flatPins = map.querySelector('.pins');
    const controller = new AbortController();
    const signal = controller.signal;
    const watch = (node, type, fn, opts = {}) => node.addEventListener(type, fn, { ...opts, signal });
    const saved = atlasState;
    const model = (id = actions.current()) => {
      const position = byId[id].location;
      return { lon: position.lon - 9.2, lat: clamp(position.lat * 0.56, -24, 23) };
    };
    if (saved.lon == null || saved.selected !== actions.current()) Object.assign(saved, model());
    saved.selected = actions.current();
    let width = 0,
      height = 0;
    let surface,
      firstCanvas,
      observer,
      step = 0,
      last = 0,
      near = false,
      motion = null,
      gesture = null;
    let ready = false,
      starting = false,
      destroyed = false;
    let progress = 0,
      desired = false,
      deadline = 0;
    let yaw = 0,
      pitch = 0,
      blockClick = false,
      manual = false,
      queued = null;
    let target = { lon: saved.lon, lat: saved.lat };
    const cache = new Map();
    const limitLatitude = 47;
    const forget = () => {
      for (const child of cache.values()) child.remove();
      cache.clear();
    };

    function rise() {
      if (ready && !step && near && !document.hidden && !destroyed) step = requestAnimationFrame(draw);
    }

    function aim(id, immediate = false) {
      if (motion) {
        queued = id;
        return;
      }
      if (saved.selected === id && !manual) return;
      manual = false;
      saved.selected = id;
      clearTimeout(deadline);
      const update = () => {
        if (destroyed) return;
        target = model(id);
        target.lon = saved.lon + wrapped(target.lon - saved.lon);
        yaw = pitch = 0;
        if (immediate || !near || !ready || prefers.matches || progress !== 1) {
          saved.lon = target.lon;
          saved.lat = target.lat;
        }
        rise();
      };
      if (immediate || !near || prefers.matches) update();
      else deadline = setTimeout(update, 76);
    }
    function slots(view) {
      const points = [];
      for (const entry of journals) {
        const p = locate(view, entry.location.lon, entry.location.lat);
        if (p.z < 0.216) continue;
        points.push({ ...p, ids: [entry.id] });
      }
      const threshold = width < 493 ? 43 : 34;
      for (;;) {
        let match = null,
          shortest = threshold;
        for (let i = 0; i < points.length; i++)
          for (let j = 0; j < i; j++) {
            const d = max(abs(points[i].x - points[j].x), abs(points[i].y - points[j].y));
            if (d < shortest) {
              match = [i, j];
              shortest = d;
            }
          }
        if (!match) break;
        const [i, j] = match,
          a = points[j],
          b = points[i],
          ids = a.ids.concat(b.ids);
        const mean = (k) => (a[k] * a.ids.length + b[k] * b.ids.length) / ids.length;
        const current = actions.current();
        const prime = a.ids.includes(current) ? a : b.ids.includes(current) ? b : null;
        points[j] = prime ? { ...prime, ids } : { x: mean('x'), y: mean('y'), z: mean('z'), ids };
        points.splice(i, 1);
      }
      return points;
    }
    function mountPoint(item) {
      const ids = item.ids,
        group = ids.length > 1;
      const node = document.createElement(group ? 'button' : 'a');
      node.className = 'world-pin' + (group ? ' many' : '');
      node.dataset.world = ids.join(',');
      const label = ids.map((id) => t(byId[id].context)).join(say('、', ', '));
      if (group) {
        node.type = 'button';
        node.setAttribute('aria-label', say('选择手记，', 'Choose a journal, ') + label);
        node.setAttribute('aria-expanded', 'false');
        node.onclick = (e) => {
          if (blockClick || gesture) return;
          if (!e.detail) map.focus({ preventScroll: true });
          const r = node.getBoundingClientRect(),
            b = map.getBoundingClientRect();
          rest();
          actions.popup({ ids }, node, e.detail === 0, {
            x: r.x + r.width / 2 - b.x,
            y: r.y + r.height / 2 - b.y
          });
        };
      } else {
        const entry = byId[ids[0]];
        node.href = Print.route(entry);
        node.dataset.frameKey = entry.key;
        node.setAttribute('aria-label', label + say('，', ', ') + t(entry.title));
        node.onfocus = () => {
          rest();
          actions.choose(entry.id);
        };
      }
      node.title = label;
      node.innerHTML = '<span>' + (group ? ids.length : '') + '</span>';
      markers.append(node);
      return node;
    }

    function plot(view) {
      const active = new Set();
      for (const group of slots(view)) {
        const key = group.ids.slice().sort().join(',');
        let node = cache.get(key);
        if (!node) {
          node = mountPoint(group);
          cache.set(key, node);
        }
        active.add(key);
        const curr = group.ids.includes(actions.current());
        node.classList.toggle('current', curr);
        node.style.transform =
          'translate3d(' + group.x.toFixed(2) + 'px,' + group.y.toFixed(2) + 'px,0) translate(-50%,-50%)';
        node.style.opacity = String(0.65 + 0.35 * smooth(0.2, 0.35, group.z));
      }
      for (const [k, el] of cache) {
        if (!active.has(k)) {
          if (el === document.activeElement) map.focus({ preventScroll: true });
          el.remove();
          cache.delete(k);
        }
      }
    }
    function rest() {
      clearTimeout(deadline);
      target = { lon: saved.lon, lat: saved.lat };
      yaw = pitch = 0;
    }
    function draw(time) {
      step = 0;
      if (!ready || destroyed || !near || !width || !height || document.hidden) return;
      const sec = last ? clamp((time - last) / 1000, 1 / 245, 1 / 23) : 1 / 60;
      last = time;
      let waiting = false;
      if (motion) {
        const t = prefers.matches ? 1 : clamp((time - motion.at) / motion.duration);
        progress = mix(motion.from, motion.to, t * t * (3 - 2 * t));
        if (t >= 1) {
          progress = motion.to;
          motion = null;
          reflect();
          if (queued) {
            aim(queued);
            queued = null;
          }
        } else waiting = true;
      } else if (!gesture && progress === 1) {
        const dx = target.lon - saved.lon,
          dy = target.lat - saved.lat;
        if (prefers.matches || abs(dx) + abs(dy) < 0.009) {
          saved.lon = target.lon;
          saved.lat = target.lat;
          yaw = pitch = 0;
        } else {
          const rate = 10.21,
            decay = exp(-rate * sec);
          const flowX = yaw - rate * dx,
            flowY = pitch - rate * dy;
          saved.lon = target.lon + (-dx + flowX * sec) * decay;
          saved.lat = clamp(target.lat + (-dy + flowY * sec) * decay, -limitLatitude, limitLatitude);
          yaw = (yaw - rate * flowX * sec) * decay;
          pitch = (pitch - rate * flowY * sec) * decay;
          waiting = true;
        }
      }
      const flat = actions.measure(),
        night = Print.theme() === 'dark';
      const state = {
        lon: wrapped(saved.lon),
        lat: saved.lat,
        t: progress,
        zoom: flat.z,
        x: flat.x,
        y: flat.y,
        density: flat.density,
        ring: 2,
        roll: -13,
        relief: 1.71,
        gloss: night ? 0.91 : 0.78,
        line: 0.74,
        dark: night
      };
      // Sizing a canvas discards its contents. Redraw in the same task
      // so the unfolding paper never shows a blank field between widths.
      surface.resize(width, height);
      const view = surface.draw(state);
      if (progress === 1) plot(view);
      // Leave the vector sheet and its buttons in place until the first
      // actual globe and its pins can replace them in the same paint.
      if (firstCanvas) {
        map.prepend(firstCanvas);
        firstCanvas = null;
        reflect();
      }
      if (waiting || (surface.refining && !map.closest('.carried'))) rise();
      else last = 0;
    }
    function reflect() {
      const sphere = progress === 1 && !motion;
      const open = progress === 0 && !motion;
      plate.dataset.projection = motion ? 'moving' : sphere ? 'sphere' : 'sheet';
      actions.spread?.(!desired);
      trigger.setAttribute('aria-expanded', String(!desired));
      map.classList.toggle('spherical', !open);
      flatPins.hidden = !open;
      markers.hidden = !sphere;
      if (!sphere) forget();
      shortcuts.hidden = !open;
      map.setAttribute('aria-label', open ? original : instructions);
      trigger.innerHTML =
        (desired
          ? say(
              '<span class="map-open"><span>展开</span>地图</span>',
              '<span class="map-open"><span>Unfold </span>map</span>'
            )
          : say('收起地图', 'Fold map')) + Print.icon(desired ? 'expand' : 'globe');
      buttonBar.hidden = false;
      buttonBar.querySelector('[data-recenter]').hidden = !sphere;
    }

    function change(round) {
      if (!ready) return;
      desired = round;
      saved.mode = round ? 'sphere' : 'sheet';
      rest();
      actions.dismiss();
      gesture = null;
      map.classList.remove('rotating');
      const goal = round ? 1 : 0;
      if (prefers.matches || !near || abs(progress - goal) < 0.001) {
        progress = goal;
        motion = null;
      } else {
        motion = {
          from: progress,
          to: goal,
          at: performance.now(),
          duration: 430 + 683 * abs(progress - goal)
        };
      }
      reflect();
      rise();
    }
    function recenter() {
      actions.dismiss();
      rest();
      manual = false;
      target = model();
      target.lon = saved.lon + wrapped(target.lon - saved.lon);
      rise();
    }
    function loss() {
      ready = false;
      saved.mode = 'sheet';
      shared = null;
      controller.abort();
      cancelAnimationFrame(step);
      clearTimeout(deadline);
      surface?.dispose();
      map.querySelector('canvas')?.remove();
      buttonBar.hidden = true;
      flatPins.hidden = shortcuts.hidden = false;
      markers.hidden = true;
      forget();
      plate.removeAttribute('data-projection');
      map.classList.remove('rotating', 'spherical');
      map.setAttribute('aria-label', original);
      actions.spread?.(false);
      actions.fallback();
    }
    function resize(w, h) {
      width = w;
      height = h;
      if (!w || !h || !ready) return;
      rise();
    }

    async function start() {
      if (ready || starting || destroyed || !window.DecompressionStream || navigator.connection?.saveData)
        return;
      starting = true;
      try {
        const preview = window.Pocket?.terrain?.();
        const detail = !shared?.detailed && preview ? getTerrain().catch(() => null) : null;
        const field = preview || (await getTerrain());
        if (destroyed) return;
        if (shared && !shared.rig.software && shared.canvas.getContext('webgl2')?.isContextLost())
          shared = null;
        if (!shared) {
          let canvas = document.createElement('canvas');
          let rig;
          try {
            rig = await make(canvas, field);
          } catch {
            // A shader may be unavailable even after a context was created.
          }
          if (destroyed) {
            rig?.dispose();
            return;
          }
          if (!rig) {
            canvas = document.createElement('canvas');
            rig = window.PaperGlobe?.build(canvas, field, { layout, orbit, eye });
          }
          if (!rig) {
            actions.spread?.(false);
            return;
          }
          canvas.className = 'earth';
          canvas.setAttribute('aria-hidden', 'true');
          shared = { canvas, rig, detailed: !preview };
        }
        const { canvas, rig } = shared;
        surface = rig;
        watch(canvas, 'webglcontextlost', loss, { once: true });
        firstCanvas = canvas;
        ready = true;
        progress = saved.mode === 'sheet' || actions.engaged() ? 0 : 1;
        desired = !!progress;
        saved.mode = desired ? 'sphere' : 'sheet';
        if (!width) {
          width = map.clientWidth;
          height = map.clientHeight;
        }
        rise();
        // The live instrument starts with exactly the field carried by
        // the folded programme. Refine only its terrain; selected place,
        // rotation, pointer state and projection remain untouched.
        const active = shared;
        if (!active.detailed)
          (detail || getTerrain())
            .then((field) => {
              if (!field || destroyed || shared !== active || active.detailed) return;
              if (active.rig.terrain) {
                active.rig.terrain(field, !prefers.matches);
              } else {
                // The software renderer keeps the same canvas and state.
                const detailed = window.PaperGlobe?.build(canvas, field, { layout, orbit, eye });
                if (detailed) surface = active.rig = detailed;
              }
              active.detailed = true;
              rise();
            })
            .catch(() => {});
      } catch {
        if (!destroyed) loss();
      }
    }
    function stopDrag(e) {
      if (e.pointerId !== gesture?.id) return;
      const g = gesture;
      gesture = null;
      map.classList.remove('rotating');
      if (g.dragged && e.type === 'pointerup') {
        if (!prefers.matches && e.timeStamp - g.time < 118) {
          target.lon += clamp(g.vx * 122, -90, 90);
          target.lat = clamp(target.lat + g.vy * 106, -limitLatitude, limitLatitude);
        }
        blockClick = true;
        setTimeout(() => {
          blockClick = false;
        }, 206);
      }
      rise();
    }
    watch(map, 'pointerdown', (e) => {
      if (!ready || !progress || motion || e.button !== 0 || !e.isPrimary) return;
      actions.dismiss();
      blockClick = false;
      rest();
      gesture = {
        x: e.clientX,
        y: e.clientY,
        id: e.pointerId,
        vx: 0,
        vy: 0,
        time: e.timeStamp,
        dragged: false
      };
      if (!e.target.closest('.world-pin')) map.setPointerCapture(e.pointerId);
    });
    watch(map, 'pointermove', (e) => {
      if (!gesture || e.pointerId !== gesture.id) return;
      const g = gesture,
        dx = e.clientX - g.x,
        dy = e.clientY - g.y;
      if (!g.dragged && Math.hypot(dx, dy) < 4.5) return;
      if (!g.dragged) {
        g.dragged = true;
        manual = true;
        map.setPointerCapture(e.pointerId);
        map.classList.add('rotating');
      }
      const dt = clamp(e.timeStamp - g.time, 5, 80);
      const k = 145 / Math.max(202, min(height, width));
      target.lon = saved.lon = saved.lon - k * dx;
      target.lat = saved.lat = clamp(saved.lat + k * dy, -limitLatitude, limitLatitude);
      g.vx = mix(g.vx, (-dx * k) / dt, 0.54);
      g.vy = mix(g.vy, (dy * k) / dt, 0.54);
      g.time = e.timeStamp;
      g.x = e.clientX;
      g.y = e.clientY;
      rise();
    });
    for (const type of ['pointerup', 'lostpointercapture', 'pointercancel']) watch(window, type, stopDrag);
    watch(
      map,
      'click',
      (e) => {
        if (blockClick && e.detail && progress) {
          e.stopImmediatePropagation();
          e.preventDefault();
        }
      },
      { capture: true }
    );
    watch(map, 'dragstart', (e) => {
      if (progress) e.preventDefault();
    });
    watch(map, 'dblclick', (e) => {
      if (progress === 1 && !motion && !e.target.closest('button,a')) change(false);
    });
    watch(map, 'keydown', (e) => {
      if (!ready || progress !== 1 || motion || e.metaKey || e.ctrlKey || e.altKey) return;
      const steps = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] };
      if (e.key === 'Home' || e.key === '0') {
        e.preventDefault();
        recenter();
      } else if (steps[e.key]) {
        e.preventDefault();
        actions.dismiss();
        if (e.target !== map) map.focus({ preventScroll: true });
        manual = true;
        const [dx, dy] = steps[e.key];
        target.lon += dx;
        target.lat = clamp(target.lat + dy, -limitLatitude, limitLatitude);
        rise();
      }
    });
    watch(trigger, 'click', () => change(!desired));
    watch(buttonBar.querySelector('[data-recenter]'), 'click', recenter);
    watch(map, 'globevisible', () => {
      // The incoming surface must already have the same terrain sample
      // on its first visible paint, even after a long invisible interval.
      if (!surface || !ready || !near) return;
      if (step) cancelAnimationFrame(step);
      draw(performance.now());
    });
    watch(window, 'paperchange', rise);
    watch(window, 'blur', () => {
      gesture = null;
      map.classList.remove('rotating');
      rise();
    });
    watch(prefers, 'change', rise);
    watch(document, 'visibilitychange', () => {
      last = 0;
      if (!document.hidden) rise();
    });
    observer = new IntersectionObserver(
      (entries) => {
        near = entries.at(-1).isIntersecting;
        last = 0;
        if (near) {
          if (!ready) start();
          else rise();
        }
      },
      { rootMargin: document.documentElement.dataset.arrival === 'lake' ? '-115px 0px 24px' : '72% 0px' }
    );
    // The sticky chart can intersect behind the lake even though
    // none of its desk is exposed. Let the actual chapter set the
    // boundary in that direction.
    observer.observe(
      document.documentElement.dataset.arrival === 'lake' ? map.closest('#travel') || map : map
    );

    return {
      point: aim,
      hold(id) {
        saved.selected = id;
        manual = true;
      },
      get available() {
        return ready;
      },
      selection: () => {
        if (ready && progress === 1) rise();
      },
      changed: () => {
        if (ready && progress < 1) rise();
      },
      resize,
      get active() {
        return ready && (progress > 0 || motion);
      },
      destroy() {
        controller.abort();
        observer.disconnect();
        cancelAnimationFrame(step);
        clearTimeout(deadline);
        destroyed = true;
      }
    };
  }

  // Both incarnations use the same terrain, projection, light and rotation.
  async function imprint(canvas, preview) {
    // The small, registered field is enough to lift a printed programme.
    // Network latency must not decide whether its first movement exists.
    // Start the same elevation request as the live globe while the
    // graphics driver compiles. The paper needn't wait for either copy.
    const ready = getTerrain();
    let detail = null, notify;
    if (preview)
      ready.then((field) => {
        detail = field;
        notify?.();
      }).catch(() => {});
    const field = preview || (await ready);
    const rig = await make(canvas, field);
    if (!rig) return null;
    function refine() {
      if (!detail) return false;
      const changed = rig.terrain(detail, !Print.prefers.matches);
      detail = null;
      return changed;
    }
    const state = () => ({
      lon: wrapped(atlasState.lon ?? 0),
      lat: atlasState.lat ?? 0,
      x: 500,
      y: 250,
      zoom: 1,
      roll: -13,
      ring: 2,
      relief: 1.71,
      line: 0.74,
      gloss: Print.theme() === 'dark' ? 0.91 : 0.78,
      dark: Print.theme() === 'dark'
    });
    return {
      rig,
      state,
      layout,
      refine,
      density,
      onChange(fn) {
        notify = fn;
      }
    };
  }
  window.Globe = { attach, imprint };
})();
