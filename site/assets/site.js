(function(){
  var L='assets/loops/';
  var CH=[
    {n:1,key:'Reel',src:'assets/video/banner.mp4',t:'Showreel',r:'Mr. Fascinate · Science communicator'},
    {n:2,key:'Keynotes',s:'Talks',src:L+'keynotes.mp4',t:'On stage',r:''},
    {n:3,key:'TV Shows',s:'TV',src:L+'tvshows.mp4',t:'On TV',r:'ABC News · WEDU PBS · ATTN · Al Roker Entertainment'},
    {n:4,key:'VFX Lab',s:'Lab',src:L+'dayonmars.mp4',t:'Day on Mars',r:'Creator · Unreal Engine series'},
    {n:5,key:'Books',src:L+'hood.mp4',t:'Hood Science',r:'Creator · Animated series, now a graphic novel'},
    {n:6,src:L+'curiosity.mp4',t:'Curiosity Theory',r:'Co-host · Podcast',b:'Space, science and culture with astrophysicist Dr. Dakotah Tyler.'},
    {n:7,src:L+'secondhome.mp4',t:'A Second Home',r:'Creator · Virtual-production series'},
    {n:8,src:L+'whya.mp4',t:'Why Am I Like This?',r:'Executive producer · PBS Digital Studios',b:'8 episodes on biology and anthropology.'},
    {n:9,src:L+'verge.mp4',t:'On The Verge',r:'Host & co-producer · Al Roker Ent.',b:'A pilot about the metaverse and what it means for us.'},
    {n:10,src:L+'wedu.mp4',t:'Climate Impact Reduction',r:'Host · WEDU PBS',b:'Filmed in Tampa just before Hurricane Ian made landfall.'},
    {n:11,src:L+'forging.mp4',t:'Forging the Future',r:'Host · Al Roker Entertainment',b:'Human missions to the Moon and Mars, including suiting up himself.'},
    {n:12,src:L+'attn.mp4',t:'Your Brain on Vegas',r:'Host · ATTN',b:'Neurotransmitters, explained one Las Vegas experience at a time.'},
    {n:13,src:L+'purecycle.mp4',t:'Everyday Science',r:'Co-host with Kari Byron',b:'The past, present and future of plastics.'},
    {n:14,src:L+'stemsummit.mp4',t:'STEM Success Summit',r:'Co-producer'},
    {n:15,src:L+'abc.mp4',t:'Soul of a Nation',r:'Featured · ABC News',b:'Primetime series, episode 2, on why STEM matters. Now on Hulu.'}
  ];
  var WALL=[14,7,8,9,10,11,12,5,1];
  var pad=function(n){return (n<10?'0':'')+n};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var main=document.getElementById('main'),osdCh=document.getElementById('osdCh'),osdCap=document.getElementById('osdCap');
  var keys=document.getElementById('keys'),wall=document.getElementById('wallGrid'),dialI=document.getElementById('dialI');
  var cv=document.getElementById('static'),cx=cv.getContext('2d'),img=cx.createImageData(160,90);
  var cur=0,raf=0;
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}

  CH.forEach(function(c,i){
    if(!c.key)return;
    var b=el('button','key');b.type='button';b.dataset.i=i;
    b.setAttribute('aria-pressed',i===0);b.setAttribute('aria-label','Channel '+c.n+', '+c.key);
    b.innerHTML='<b><span class="kl">'+c.key+'</span><span class="ks">'+(c.s||c.key)+'</span></b>';
    b.onclick=function(){tune(i)};keys.appendChild(b);
  });
  wall.textContent='';   /* replace the plain list with the video tiles */
  WALL.forEach(function(i,k){
    var c=CH[i],m=el('button','show tone'+((k+Math.floor(k/3))%3));m.type='button';m.dataset.i=i;
    m.setAttribute('aria-label','Play '+c.t+' on the big screen. '+c.r);
    m.innerHTML='<div class="mset"><div class="mbez"><div class="scr"><video muted loop playsinline preload="none" src="'+c.src+'" aria-hidden="true"></video><div class="cap"><span></span><span></span></div></div></div></div>';
    var cp=m.querySelector('.cap');cp.children[0].textContent=c.t;cp.children[1].textContent=c.r;
    if(c.b)m.appendChild(el('p',null,c.b));
    m.onclick=function(){tune(i);toTuner()};
    wall.appendChild(m);
  });

  function toTuner(){document.getElementById('tuner').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'})}
  function noise(ctx,id){var d=id.data;for(var p=0;p<d.length;p+=4){var v=Math.random()*255|0;d[p]=d[p+1]=d[p+2]=v;d[p+3]=255}ctx.putImageData(id,0,0)}
  var hint=document.getElementById('tvhint');
  try{localStorage.removeItem('mf-tvhint')}catch(e){}   /* earlier builds remembered it; clear that */
  function hideHint(){if(hint)hint.classList.add('off')}
  function tune(i){
    i=(i+CH.length)%CH.length;if(i===cur)return;cur=i;var c=CH[i];
    hideHint();
    document.querySelectorAll('.key[data-i]').forEach(function(k){k.setAttribute('aria-pressed',+k.dataset.i===i)});
    document.querySelectorAll('.show[data-i]').forEach(function(k){k.setAttribute('aria-current',+k.dataset.i===i)});
    dialI.style.transform='rotate('+(i*(300/(CH.length-1))-150)+'deg)';
    osdCh.textContent='CH '+pad(c.n);
    var swap=function(){
      main.src=c.src;main.removeAttribute('poster');var p=main.play();if(p&&p.catch)p.catch(function(){});
      main.setAttribute('aria-label','Main screen: '+c.t);
      osdCap.innerHTML='<span></span><span></span>';osdCap.children[0].textContent=c.t;osdCap.children[1].textContent=c.r;
    };
    if(reduce){swap();return}
    cancelAnimationFrame(raf);cv.classList.add('on');var t0=performance.now(),swapped=false;
    (function loop(t){noise(cx,img);if(!swapped&&t-t0>110){swap();swapped=true}
      if(t-t0<300){raf=requestAnimationFrame(loop)}else{cv.classList.remove('on')}})(t0);
  }
  dialI.style.transform='rotate(-150deg)';
  document.getElementById('dial').onclick=function(){tune(cur+1)};
  document.getElementById('watchMars').onclick=function(){tune(3);toTuner()};
  document.addEventListener('keydown',function(e){
    if(e.target.closest&&e.target.closest('input,textarea,select'))return;
    var inTuner=e.target.closest&&e.target.closest('#tuner');
    if(e.key==='ArrowRight'||(inTuner&&e.key==='ArrowUp')){e.preventDefault();tune(cur+1)}
    else if(e.key==='ArrowLeft'||(inTuner&&e.key==='ArrowDown')){e.preventDefault();tune(cur-1)}
  });

  /* Universe Game: still frame of static */


  /* RAW / FINAL wipe */
  var cmp=document.getElementById('cmp'),wipe=document.getElementById('wipe'),tagA=document.getElementById('tagA'),tagB=document.getElementById('tagB');
  function setWipe(v){v=Math.max(0,Math.min(100,+v));wipe.value=v;cmp.style.setProperty('--p',v+'%');
    var r=Math.round(v);wipe.setAttribute('aria-valuetext',r+'% raw, '+(100-r)+'% final');tagA.style.opacity=v<14?0:1;tagB.style.opacity=v>86?0:1}
  wipe.addEventListener('input',function(){setWipe(wipe.value)});
  var drag=false;function fromX(x){var r=cmp.getBoundingClientRect();setWipe((x-r.left)/r.width*100)}
  cmp.addEventListener('pointerdown',function(e){drag=true;cmp.setPointerCapture(e.pointerId);wipe.focus({preventScroll:true});fromX(e.clientX)});
  cmp.addEventListener('pointermove',function(e){if(drag)fromX(e.clientX)});
  ['pointerup','pointercancel'].forEach(function(n){cmp.addEventListener(n,function(){drag=false})});
  var an=0;
  document.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){
    var to=+b.dataset.go;cancelAnimationFrame(an);if(reduce){setWipe(to);return}
    var from=+wipe.value,t0=performance.now();
    (function st(t){var k=Math.min(1,(t-t0)/420);k=1-Math.pow(1-k,3);setWipe(from+(to-from)*k);if(k<1)an=requestAnimationFrame(st)})(t0);
  }});
  setWipe(50);

  /* Videos play only while on screen (saves data and battery on phones and school laptops). */
  if('IntersectionObserver' in window){
    var vio=new IntersectionObserver(function(es){
      es.forEach(function(e){
        var v=e.target;
        if(e.isIntersecting){if(!reduce||v.id==='main'){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){})}}
        else v.pause();
      });
    },{rootMargin:'250px 0px'});
    Array.prototype.forEach.call(document.querySelectorAll('video'),function(v){vio.observe(v)});
  }else{
    Array.prototype.forEach.call(document.querySelectorAll('#wallGrid video'),function(v){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){})});
  }

  /* Stats count up once when they scroll into view. */
  (function(){
    var box=document.querySelector('.stats');if(!box||reduce||!('IntersectionObserver' in window))return;
    var items=Array.prototype.map.call(box.querySelectorAll('dt'),function(dt){
      var m=/^(\d+)(.*)$/.exec(dt.textContent.trim());return m?{el:dt,n:+m[1],s:m[2]}:null}).filter(Boolean);
    items.forEach(function(it){it.el.style.fontVariantNumeric='tabular-nums'});
    var io=new IntersectionObserver(function(es){
      if(!es[0].isIntersecting)return;io.disconnect();
      var t0=performance.now(),D=1200;
      (function step(now){
        var k=Math.min(1,(now-t0)/D),e=1-Math.pow(1-k,3);
        items.forEach(function(it){it.el.textContent=Math.round(it.n*e)+it.s});
        if(k<1)requestAnimationFrame(step);
      })(t0);
    },{threshold:.4});
    io.observe(box);
  })();

  /* View reel: plays the Vimeo reel in a dialog on this page. Without dialog support the link just opens Vimeo. */
  (function(){
    var btn=document.getElementById('reelBtn'),dlg=document.getElementById('reel'),fr=document.getElementById('reelFrame');
    if(!btn||!dlg||!dlg.showModal)return;
    btn.addEventListener('click',function(e){
      e.preventDefault();
      fr.src='https://player.vimeo.com/video/691139515?autoplay=1&title=0&byline=0&portrait=0&dnt=1';
      dlg.showModal();
    });
    document.getElementById('reelClose').addEventListener('click',function(){dlg.close()});
    dlg.addEventListener('click',function(e){if(e.target===dlg)dlg.close()});
    dlg.addEventListener('close',function(){fr.removeAttribute('src');btn.focus()});
  })();

  /* Floating Book button steps aside while another Book button or the form is already on screen. */
  (function(){
    var fab=document.querySelector('.fab'),seen=new Map();
    if(!fab||!('IntersectionObserver' in window))return;
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){seen.set(e.target,e.isIntersecting)});
      var any=false;seen.forEach(function(v){any=any||v});
      fab.classList.toggle('off',any);fab.tabIndex=any?-1:0;
    });
    [document.querySelector('.ctas'),document.getElementById('bookform')].forEach(function(el){if(el)io.observe(el)});
  })();

  /* the pointer beside the form scrolls to it and puts the cursor in the first field */
  (function(){var c=document.getElementById('formcta'),f=document.getElementById('bookform');if(!c||!f)return;
    c.addEventListener('click',function(e){e.preventDefault();f.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});var i=f.querySelector('input[name=name]');if(i)setTimeout(function(){i.focus({preventScroll:true})},reduce?0:450)});
  })();

  /* Forms post to Formspree. Success is only shown when the service confirms it. */
  var FORM_ENDPOINT='https://formspree.io/f/mykddqdv';
  function wireForm(formId,msgId,subject,okText){
    var f=document.getElementById(formId),m=document.getElementById(msgId);
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var b=f.querySelector('button[type=submit]'),d=new FormData(f);
      d.append('_subject',subject);d.append('source','Mr. Fascinate site');
      b.disabled=true;m.textContent='Sending…';
      fetch(FORM_ENDPOINT,{method:'POST',body:d,headers:{Accept:'application/json'}})
        .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);f.reset();m.textContent=okText})
        .catch(function(){m.innerHTML='That did not send. Please email <a href="mailto:justin@fascinate.media">justin@fascinate.media</a> instead.'})
        .then(function(){b.disabled=false});
    });
  }
  wireForm('notify','nmsg','Nate & Sci-Fly: notify me','Thanks. You are on the list.');
  wireForm('bookform','bmsg','Booking request (Mr. Fascinate site)','Request sent. Justin\'s team will reply by email.');
})();
