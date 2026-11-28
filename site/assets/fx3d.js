/* Depth layer (see fx3d.css): the rendered TV and its frame sequence, book objects, leaning show tiles. */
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

  /* Hero set: the rendered TV. Frames are stills of the same set under a moving light; the scroll position picks the frame. */
  var hero=document.querySelector('.hero'),pod=document.querySelector('.pod'),wrap=document.querySelector('.podwrap');
  var FR='assets/img/tv3d/',N=16,frames=[],ready=[],cur=-1,cv=null,cx2=null;
  function place(el,r){if(!el||!r)return;el.style.left=r.left+'%';el.style.top=r.top+'%';el.style.width=r.width+'%';el.style.height=r.height+'%'}
  function draw(i){
    i=clamp(Math.round(i),0,N-1);if(!ready[i]){for(var k=1;k<N;k++){if(ready[i-k]){i=i-k;break}if(ready[i+k]){i=i+k;break}}}
    if(!ready[i]||i===cur||!cx2)return;cur=i;cx2.clearRect(0,0,cv.width,cv.height);cx2.drawImage(frames[i],0,0,cv.width,cv.height);
  }
  /* the sweep runs from the top of the page until the set has scrolled out of view */
  function fromScroll(){var end=wrap?wrap.getBoundingClientRect().bottom+scrollY:800;return clamp(scrollY/Math.max(1,end*.92),0,1)*(N-1)}
  if(pod&&wrap){
    fetch(FR+'rects.json').then(function(r){return r.json()}).then(function(R){
      N=R.frames||16;
      wrap.style.setProperty('--tvar',R.image.width+'/'+R.image.height);
      place(pod.querySelector('.bezel'),R.screen);
      var sc=pod.querySelector('.screen');if(sc&&R.screen.borderRadius)sc.style.borderRadius=R.screen.borderRadius;
      Array.prototype.forEach.call(pod.querySelectorAll('.key'),function(k,i){place(k,R.keys[i])});
      place(pod.querySelector('.dialwrap'),R.dial);
      cv=document.createElement('canvas');cv.className='tvimg';cv.width=R.image.width;cv.height=R.image.height;cv.setAttribute('aria-hidden','true');
      cx2=cv.getContext('2d');pod.insertBefore(cv,pod.firstChild);
      function load(i,cb){var im=new Image();im.onload=function(){ready[i]=true;cb&&cb()};im.src=FR+'tv3d-'+(i<10?'0':'')+i+'.webp';frames[i]=im}
      load(0,function(){
        draw(fromScroll());
        var left=N-1;
        for(var i=1;i<N;i++)load(i,function(){
          draw(fromScroll());
          if(--left===0&&!reduce&&scrollY<10){        /* one light sweep on arrival */
            var t0=performance.now();(function sweep(now){var k=Math.min(1,(now-t0)/1700);draw(Math.sin(k*Math.PI)*(N-1));if(k<1&&scrollY<10)requestAnimationFrame(sweep);else draw(fromScroll())})(t0);
          }
        });
      });
    }).catch(function(){});
    if('ResizeObserver' in window)new ResizeObserver(function(){wrap.style.setProperty('--tvw',wrap.offsetWidth+'px')}).observe(wrap);
  }

  if(reduce)return;

  /* The set also leans a few degrees toward a fine pointer; on touch it sways slowly. */
  var tx=0,ty=0,cx=0,cy=0,raf=0,heroOn=true,t0=performance.now();
  function frame(now){
    raf=0;
    if(!fine){tx=Math.sin((now-t0)/2600)*.38;ty=clamp(scrollY/520,0,1)*.9-.1}
    cx+=(tx-cx)*.09;cy+=(ty-cy)*.09;
    pod.style.setProperty('--ry',(cx*7).toFixed(2)+'deg');
    pod.style.setProperty('--rx',(-cy*5).toFixed(2)+'deg');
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
    draw(fromScroll());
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
