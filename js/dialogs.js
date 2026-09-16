/* Shared scroll locking and focus management for photo / film dialogs. */
(function(){
  var lockCount=0, lockY=0;
  window.lockScroll=function(){
    if(++lockCount>1)return;
    lockY=scrollY;
    var s=document.body.style;
    s.position='fixed';s.top=-lockY+'px';s.left='0';s.right='0';s.width='100%';s.overflow='hidden';
  };
  window.unlockScroll=function(){
    if(!lockCount || --lockCount>0)return;
    var s=document.body.style;
    s.position='';s.top='';s.left='';s.right='';s.width='';s.overflow='';
    window.scrollTo({top:lockY,behavior:'instant'});
  };

  /* One shared focus lifecycle for nested image and film dialogs. */
  var dialogs=[];
  window.activateDialog=function(el,onClose){
    var previous=document.activeElement;
    var wasInert=el.inert;el.inert=false;
    var inerted=[];
    Array.from(document.body.children).forEach(function(sibling){
      if(sibling!==el && !sibling.contains(el) && !sibling.inert && !['SCRIPT','STYLE'].includes(sibling.tagName)){
        sibling.inert=true;inerted.push(sibling);
      }
    });
    el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.tabIndex=-1;
    var record={el:el};dialogs.push(record);
    function keydown(e){
      if(dialogs[dialogs.length-1]!==record)return;
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();onClose();return;}
      if(e.key!=='Tab')return;
      var focusable=Array.from(el.querySelectorAll('a[href],button:not([disabled]),[tabindex="0"],input,select,textarea')).filter(function(x){return x.getClientRects().length;});
      if(!focusable.length){e.preventDefault();el.focus();return;}
      var first=focusable[0],last=focusable[focusable.length-1];
      if(e.shiftKey && (document.activeElement===first || document.activeElement===el)){e.preventDefault();last.focus();}
      else if(!e.shiftKey && (document.activeElement===last || !el.contains(document.activeElement))){e.preventDefault();first.focus();}
    }
    document.addEventListener('keydown',keydown,true);
    var focusTarget=el.querySelector('button');(focusTarget || el).focus({preventScroll:true});
    return function(){
      document.removeEventListener('keydown',keydown,true);
      dialogs.splice(dialogs.indexOf(record),1);
      inerted.forEach(function(sibling){sibling.inert=false;});
      el.inert=wasInert;
      if(previous && previous.isConnected)previous.focus({preventScroll:true});
    };
  };
})();
