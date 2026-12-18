// Меню сайта на узких экранах
(function(){
  var header=document.querySelector("header.top"), btn=document.querySelector(".navtoggle");
  if(!header||!btn){return;}
  var en=(document.documentElement.lang||"ru").slice(0,2)==="en";
  var L={open:en?"\u2715 Close":"\u2715 Закрыть", shut:en?"\u2630 Menu":"\u2630 Меню"};
  function set(o){header.classList.toggle("open",o);btn.setAttribute("aria-expanded",o?"true":"false");btn.textContent=o?L.open:L.shut;}
  btn.addEventListener("click",function(){set(!header.classList.contains("open"));});
  header.querySelectorAll("nav a").forEach(function(a){a.addEventListener("click",function(){set(false);});});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"){set(false);}});
  window.addEventListener("resize",function(){if(window.innerWidth>=1240){set(false);}});
})();

// Оформление: тень шапки, плавное появление блоков, кнопка «Наверх»
(function(){
  var root=document.documentElement; root.classList.add("js");
  var header=document.querySelector("header.top");
  var en=(root.lang||"ru").slice(0,2)==="en";

  var top=document.createElement("button");
  top.className="totop"; top.type="button"; top.textContent="\u2191";
  top.setAttribute("aria-label",en?"Back to top":"Наверх");
  document.body.appendChild(top);
  top.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"});});

  function onScroll(){
    var y=window.pageYOffset||0;
    if(header){header.classList.toggle("scrolled",y>8);}
    top.classList.toggle("show",y>700);
  }
  window.addEventListener("scroll",onScroll,{passive:true}); onScroll();

  if(!("IntersectionObserver" in window)){return;}
  var sel=".card,.steps>div,.ways>div,.photos>figure,.item,.facts>div,.gallery>figure,.timeline li,.prayer,blockquote,.days>div,.box,.ulist li,.video,.empty";
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}});
  },{threshold:0.12,rootMargin:"0px 0px -6% 0px"});
  document.querySelectorAll(sel).forEach(function(el,i){
    var idx=Array.prototype.indexOf.call(el.parentNode.children,el);
    el.style.transitionDelay=Math.min(idx,4)*70+"ms";
    el.classList.add("reveal"); io.observe(el);
  });
  setTimeout(function(){document.querySelectorAll(".reveal:not(.in)").forEach(function(el){var r=el.getBoundingClientRect();if(r.top<window.innerHeight*1.5){el.classList.add("in");}});},3500);
})();
