/* 3D trial layer (see fx3d.css). Sets a handful of CSS variables; all drawing is CSS. */
(function(){
  var root=document.documentElement;
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  function clamp(v,a,b){return v<a?a:v>b?b:v}

  /* Books: wrap the covers so they can carry edges, a back board and a sheen. */
  function book(el){
    if(!el||el.classList.contains('book3d'))return el;
    el.classList.add('book3d');var s=document.createElement('i');s.className='sheen';s.setAttribute('aria-hidden','true');el.appendChild(s);return el;
  }
  var books=[];
  var ug=document.querySelector('.ugart');if(ug)books.push(book(ug));
  var hc=document.querySelector('.pages img');
  if(hc){var w=document.createElement('span');hc.parentNode.insertBefore(w,hc);w.appendChild(hc);books.push(book(w))}

  if(reduce)return;

  /* Hero set: follows a fine pointer; on touch it sways slowly and leans back as you scroll. */
  var hero=document.querySelector('.hero'),pod=document.querySelector('.pod');
  var tx=0,ty=0,cx=0,cy=0,raf=0,heroOn=true,t0=performance.now();
  function frame(now){
    raf=0;
    if(!fine){tx=Math.sin((now-t0)/2600)*.38;ty=clamp(scrollY/520,0,1)*.9-.1}
    cx+=(tx-cx)*.09;cy+=(ty-cy)*.09;
    pod.style.setProperty('--ry',(cx*7).toFixed(2)+'deg');
    pod.style.setProperty('--rx',(-cy*5).toFixed(2)+'deg');
    pod.style.setProperty('--gx',(32+cx*26).toFixed(1)+'%');
    pod.style.setProperty('--gy',(18+cy*18).toFixed(1)+'%');
    if(heroOn&&(!fine||Math.abs(tx-cx)>.002||Math.abs(ty-cy)>.002))kick();
  }
  function kick(){if(!raf)raf=requestAnimationFrame(frame)}
  if(hero&&pod){
    if(fine){
      hero.addEventListener('pointermove',function(e){
        var r=pod.getBoundingClientRect();
        tx=clamp((e.clientX-(r.left+r.width/2))/(innerWidth/2),-1,1);
        ty=clamp((e.clientY-(r.top+r.height/2))/(innerHeight/2),-1,1);kick();
      });
      hero.addEventListener('pointerleave',function(){tx=ty=0;kick()});
    }
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){heroOn=es[0].isIntersecting;if(heroOn)kick()}).observe(hero);
    kick();
  }

  /* Shows wall */
  var wall=document.getElementById('wallGrid');
  if(wall&&fine){
    wall.addEventListener('pointermove',function(e){
      var s=e.target.closest&&e.target.closest('.show');if(!s)return;
      var m=s.querySelector('.mset'),r=m.getBoundingClientRect();
      m.style.setProperty('--ry',(clamp((e.clientX-r.left)/r.width-.5,-.5,.5)*12).toFixed(2)+'deg');
      m.style.setProperty('--rx',(-clamp((e.clientY-r.top)/r.height-.5,-.5,.5)*10).toFixed(2)+'deg');
    });
    wall.addEventListener('pointerout',function(e){
      var s=e.target.closest&&e.target.closest('.show');if(!s||s.contains(e.relatedTarget))return;
      var m=s.querySelector('.mset');m.style.setProperty('--rx','0deg');m.style.setProperty('--ry','0deg');
    });
  }

  /* Scroll-linked pieces: book angle, cutout drift, and (touch only) the wall sets. */
  var cut=document.querySelector('.cutout img'),ticking=false;
  function pos(el){var r=el.getBoundingClientRect();return clamp((r.top+r.height/2)/innerHeight,-.3,1.3)} /* 0 = top of screen, 1 = bottom */
  function onScroll(){
    ticking=false;
    books.forEach(function(b){b.style.setProperty('--by',(-11-18*clamp(pos(b),0,1)).toFixed(1)+'deg')});
    if(cut)cut.style.setProperty('--py',((pos(cut)-.5)*-34).toFixed(1)+'px');
    if(wall&&!fine){
      var sets=wall.querySelectorAll('.mset');
      for(var i=0;i<sets.length;i++){var p=pos(sets[i]);if(p>-.2&&p<1.2)sets[i].style.setProperty('--rx',((.5-p)*-16).toFixed(1)+'deg')}
    }
  }
  addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
  addEventListener('resize',onScroll);onScroll();
})();
