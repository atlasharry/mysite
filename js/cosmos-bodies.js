/* Optional: drawSolarBody.prewarm() once during idle preparation.
   Index: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.
   x/y/r are CSS canvas units. alpha is absolute; caller alpha is restored.
   Eight 128px sprites use ~512KiB. Each subsequent call is one drawImage. */
var drawSolarBody = (function(){
  var SIZE = 128, R = 28, HALF = SIZE / (2 * R), cache = [];
  var palette = [
    ["#c5b9a5", "#948d82", "#4b4a47"],
    ["#f0dec0", "#c7ac7e", "#75634e"],
    ["#a0c5ca", "#5593a8", "#254457"],
    ["#e1ac83", "#bd7757", "#6b4135"],
    ["#ead8b4", "#c5ab86", "#756351"],
    ["#eee4c7", "#c7b893", "#7e7057"],
    ["#c6ded8", "#8bb7b8", "#476d79"],
    ["#a0bce2", "#6489c0", "#293f71"]
  ];
  function ellipse(c,x,y,rx,ry,angle,color){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,angle||0,0,Math.PI*2);c.fill();
  }
  function band(c,y,width,color,bend){
    c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";c.beginPath();
    c.moveTo(-1.08,y-.08);c.bezierCurveTo(-.45,y+bend,.4,y+bend,1.08,y+.02);c.stroke();
  }
  function ring(c,front){
    c.save();c.rotate(-.36);
    var start=front?0:Math.PI,end=front?Math.PI:Math.PI*2;
    function strip(outer,inner,color){
      c.fillStyle=color;c.beginPath();
      c.ellipse(0,0,outer,outer*.32,0,start,end);
      c.ellipse(0,0,inner,inner*.32,0,end,start,true);
      c.closePath();c.fill();
    }
    c.globalAlpha=front ? .87 : .48;
    strip(2.10,1.91,"#ada994");
    strip(1.87,1.48,"#d7c9a5");
    strip(1.45,1.30,"#9f947a");
    /* A narrow gap stays readable at 5–9px without turning into a heavy line. */
    c.globalAlpha=front ? .55 : .22;
    strip(1.69,1.64,"#827962");
    c.restore();
  }
  function plate(index){
    var canvas=document.createElement("canvas");canvas.width=canvas.height=SIZE;
    var c=canvas.getContext("2d");c.translate(SIZE/2,SIZE/2);c.scale(R,R);
    if(index===5)ring(c,false);
    c.save();c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.clip();
    var p=palette[index];
    var base=c.createRadialGradient(-.4,-.48,.08,.18,.2,1.4);
    base.addColorStop(0,p[0]);base.addColorStop(.53,p[1]);base.addColorStop(1,p[2]);
    c.fillStyle=base;c.fillRect(-1,-1,2,2);

    if(index===0){
      [[-.33,-.19,.18],[.27,.34,.13],[.25,-.5,.10],[-.36,.56,.08]].forEach(function(a){
        ellipse(c,a[0],a[1],a[2],a[2]*.83,-.2,"rgba(48,45,42,.18)");
        c.strokeStyle="rgba(242,232,204,.20)";c.lineWidth=.028;c.beginPath();
        c.arc(a[0],a[1],a[2],.12,2.5);c.stroke();
      });
    }else if(index===1){
      band(c,-.36,.13,"rgba(249,235,205,.22)",.12);
      band(c,.06,.09,"rgba(132,102,67,.16)",.07);
      band(c,.35,.16,"rgba(248,231,193,.15)",.09);
    }else if(index===2){
      c.fillStyle="#a4b299";c.beginPath();
      c.moveTo(-.37,-.73);c.lineTo(.04,-.67);c.lineTo(.21,-.40);c.lineTo(.04,-.19);
      c.lineTo(.31,.04);c.lineTo(.21,.39);c.lineTo(.03,.68);c.lineTo(-.11,.37);
      c.lineTo(-.21,.04);c.lineTo(-.46,-.09);c.lineTo(-.56,-.39);c.closePath();c.fill();
      ellipse(c,.55,.48,.19,.12,-.3,"#a5af93");
      band(c,-.37,.074,"rgba(249,250,235,.69)",.13);
      band(c,.16,.06,"rgba(246,249,238,.58)",-.12);
      ellipse(c,-.10,-.90,.36,.075,0,"rgba(238,245,237,.7)");
    }else if(index===3){
      ellipse(c,-.21,.25,.38,.17,.36,"rgba(110,54,41,.25)");
      ellipse(c,.31,-.28,.18,.28,-.4,"rgba(141,67,45,.2)");
      ellipse(c,-.08,-.88,.25,.09,-.12,"rgba(242,221,195,.70)");
    }else if(index===4){
      band(c,-.57,.12,"rgba(247,232,197,.53)",.06);
      band(c,-.30,.15,"rgba(145,99,71,.47)",.10);
      band(c,-.06,.09,"rgba(246,229,190,.49)",.06);
      band(c,.20,.17,"rgba(162,112,79,.48)",.06);
      band(c,.46,.08,"rgba(248,228,190,.40)",.05);
      ellipse(c,.32,.29,.17,.078,-.08,"rgba(170,95,68,.77)");
      ellipse(c,.29,.27,.10,.028,-.08,"rgba(221,162,111,.45)");
    }else if(index===5){
      band(c,-.29,.13,"rgba(147,126,87,.23)",.055);
      band(c,.18,.09,"rgba(245,231,194,.29)",.06);
      band(c,.42,.07,"rgba(151,129,89,.18)",.04);
    }else if(index===6){
      band(c,-.1,.17,"rgba(220,238,225,.16)",.03);
      band(c,.43,.07,"rgba(68,130,145,.12)",.015);
    }else{
      band(c,-.35,.085,"rgba(190,214,236,.25)",.035);
      band(c,.28,.12,"rgba(45,74,135,.22)",.035);
      ellipse(c,.28,.17,.16,.085,-.10,"rgba(28,48,99,.34)");
      band(c,.07,.028,"rgba(228,233,241,.34)",.02);
    }
    /* All bodies share a light source at upper left. The broad terminator
       survives downsampling; no per-frame gradient or expensive shadow blur. */
    var shade=c.createRadialGradient(-.43,-.48,.20,-.16,-.12,1.27);
    shade.addColorStop(0,"rgba(9,13,20,0)");shade.addColorStop(.57,"rgba(9,13,20,0)");
    shade.addColorStop(.81,"rgba(9,13,20,.14)");shade.addColorStop(1,"rgba(9,13,20,.54)");
    c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
    c.strokeStyle="rgba(229,228,211,.26)";c.lineWidth=.025;c.beginPath();
    c.arc(0,0,.98,Math.PI*.91,Math.PI*1.60);c.stroke();
    if(index===5)ring(c,true);
    cache[index]=canvas;return canvas;
  }
  function drawSolarBody(ctx,x,y,r,index,alpha){
    if(!(r>0) || (alpha!=null && alpha<=0))return;
    index=Math.max(0,Math.min(7,index|0));
    var sprite=cache[index]||plate(index),previous=ctx.globalAlpha;
    ctx.globalAlpha=alpha==null?1:Math.max(0,Math.min(1,alpha));
    ctx.drawImage(sprite,x-r*HALF,y-r*HALF,r*HALF*2,r*HALF*2);
    ctx.globalAlpha=previous;
  }
  drawSolarBody.prewarm=function(){for(var i=0;i<8;i++)if(!cache[i])plate(i);};
  return drawSolarBody;
})();
