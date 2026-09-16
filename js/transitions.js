(function(){
  var nav = document.getElementById('nav');
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('on'); io.unobserve(e.target); } });
  }, {threshold:.08});
  window.observeReveals = function(root){
    (root || document).querySelectorAll('.reveal:not(.on)').forEach(function(el){
      if(reduced.matches) el.classList.add('on'); else io.observe(el);
    });
  };
  var items=[],index=0,releaseFocus=null,box=document.getElementById('lightbox');
  function show(){
    var item=items[index],img=box.querySelector('img');
    img.src=item.src;img.alt=item.cap || (window.I18N && I18N.lang==='zh'?'摄影作品':'Photograph');
    box.querySelector('.lb-cap').textContent=(item.cap?item.cap+' · ':'')+(index+1)+' / '+items.length;
    box.querySelector('.lb-prev').hidden=items.length<2;
    box.querySelector('.lb-next').hidden=items.length<2;
  }
  function close(){
    if(!box || box.hidden)return;
    box.hidden=true;unlockScroll();
    if(releaseFocus){releaseFocus();releaseFocus=null;}
  }
  function step(delta){index=(index+delta+items.length)%items.length;show();}
  window.openLightbox=function(list,i){
    if(!box || !list.length)return;
    if(!box.hidden)close();
    items=list;index=Math.max(0,Math.min(list.length-1,i || 0));box.hidden=false;
    lockScroll();show();releaseFocus=activateDialog(box,close);
  };
  document.addEventListener('DOMContentLoaded',function(){
    observeReveals();
    var menu=document.getElementById('menuToggle'),links=document.getElementById('navLinks');
    function closeMenu(){nav.classList.remove('menu-open');menu.setAttribute('aria-expanded','false');}
    menu.addEventListener('click',function(){
      var open=menu.getAttribute('aria-expanded')!=='true';
      nav.classList.toggle('menu-open',open);menu.setAttribute('aria-expanded',String(open));
    });
    links.querySelectorAll('a').forEach(function(a){a.addEventListener('click',closeMenu);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape' && nav.classList.contains('menu-open')){closeMenu();menu.focus();}});
    document.addEventListener('pointerdown',function(e){if(!nav.contains(e.target))closeMenu();});
    matchMedia('(min-width:761px)').addEventListener('change',closeMenu);
    var sections=Array.from(document.querySelectorAll('section[id]')),ticking=false;
    function updateNav(){
      ticking=false;nav.classList.toggle('scrolled',scrollY>20);
      var active=sections[0];
      sections.forEach(function(section){if(section.getBoundingClientRect().top<=innerHeight*.36)active=section;});
      links.querySelectorAll('a').forEach(function(a){
        var current=a.getAttribute('href')==='#'+active.id;
        a.classList.toggle('active',current);
        if(current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
      });
    }
    addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(updateNav);}},{passive:true});
    updateNav();
    if(!box)return;
    box.querySelector('.lb-close').addEventListener('click',close);
    box.querySelector('.lb-back').addEventListener('click',close);
    box.querySelector('.lb-prev').addEventListener('click',function(){step(-1);});
    box.querySelector('.lb-next').addEventListener('click',function(){step(1);});
    box.addEventListener('click',function(e){if(e.target===box)close();});
    document.addEventListener('keydown',function(e){
      if(box.hidden)return;
      if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}
      if(e.key==='ArrowRight'){e.preventDefault();step(1);}
    });
    var start=null;
    box.addEventListener('pointerdown',function(e){if(e.target.tagName==='IMG')start={x:e.clientX,y:e.clientY};},{passive:true});
    box.addEventListener('pointercancel',function(){start=null;});
    box.addEventListener('pointerup',function(e){
      if(!start)return;
      var dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;
      if(Math.abs(dx)>60 && Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1);
      else if(Math.abs(dy)>90 && Math.abs(dy)>Math.abs(dx)*1.5)close();
    },{passive:true});
  });
})();
