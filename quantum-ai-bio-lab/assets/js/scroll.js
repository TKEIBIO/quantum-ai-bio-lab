/* Progressive enhancement: the page remains readable without scripts or animation. */
(() => {
  const start = () => {
    if (typeof IS_EN !== "undefined" && IS_EN) document.querySelectorAll("[data-en]").forEach(el=>{el.textContent=el.dataset.en;});
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const steps = Array.from(document.querySelectorAll(".q-step"));
    const num = document.querySelector(".q-stage-number"), label = document.querySelector(".q-stage-label"), index = document.querySelector(".q-stage-index"), track = document.querySelector(".q-stage-track span");
    let active = -1;
    function setStep(i) {
      if (i===active || !steps[i] || !num || !label || !index || !track) return;
      active=i;
      steps.forEach((el,j)=>el.classList.toggle("is-current",i===j));
      num.textContent=steps[i].dataset.number;label.textContent=steps[i].dataset.label;
      index.textContent=String(i+1).padStart(2,"0")+" / "+String(steps.length).padStart(2,"0");track.style.width=((i+1)/steps.length*100)+"%";
    }
    setStep(0);
    if (reduce.matches) return;
    const progress=document.createElement("div");progress.className="q-scroll-progress";progress.setAttribute("aria-hidden","true");document.body.append(progress);
    const hero=document.querySelector(".hero"),figure=hero?.querySelector(".figure");
    let queued=false;
    function render() {
      queued=false;
      const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
      progress.style.transform="scaleX("+Math.max(0,Math.min(1,window.scrollY/max))+")";
      if(figure&&hero) figure.style.setProperty("--hero-shift",Math.min(25,Math.max(0,window.scrollY)*.055)+"px");
      if(steps.length) {
        const target=window.innerHeight*.52;
        let nearest=0, distance=Infinity;
        steps.forEach((el,i)=>{const r=el.getBoundingClientRect();const d=Math.abs((r.top+r.bottom)/2-target);if(d<distance){distance=d;nearest=i;}});
        setStep(nearest);
      }
    }
    function queue(){if(!queued){queued=true;requestAnimationFrame(render);}}
    window.addEventListener("scroll",queue,{passive:true});window.addEventListener("resize",queue);queue();
    if ("IntersectionObserver" in window) {
      document.documentElement.classList.add("q-motion");
      const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("q-visible");observer.unobserve(entry.target);}}),{threshold:0.08,rootMargin:"0px 0px 20px 0px"});
      function observe() {
        document.querySelectorAll("main .block .sec-head, main .block .two-col > div, #research-preview .topic, #activity-preview .event-card, .q-story-head, .q-step").forEach((el,i)=>{
          if(el.classList.contains("q-reveal")) return;
          if(el.getBoundingClientRect().top<window.innerHeight*.85) return;
          el.classList.add("q-reveal");el.style.setProperty("--reveal-delay",((i%3)*65)+"ms");observer.observe(el);
        });
      }
      observe();new MutationObserver(observe).observe(document.querySelector("main"),{childList:true,subtree:true});
    }
    reduce.addEventListener?.("change",()=>{if(reduce.matches){document.documentElement.classList.remove("q-motion");progress.remove();}});
  };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start,{once:true}); else start();
})();