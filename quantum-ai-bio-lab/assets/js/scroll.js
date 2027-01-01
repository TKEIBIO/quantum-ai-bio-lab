/* Progressive enrichment: scroll stories remain readable without JavaScript. */
(() => {
  const start = () => {
    const en = typeof IS_EN !== "undefined" && IS_EN;
    if (en) document.querySelectorAll("[data-en]").forEach(el => { el.textContent = el.dataset.en; });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stories = Array.from(document.querySelectorAll(".q-demo")).map(section => {
      const screen=section.querySelector(".q-demo-screen"), steps=[...section.querySelectorAll(".q-demo-step")];
      const art=screen.querySelector(".q-demo-art"), canvas=document.createElement("canvas");
      canvas.width=720; canvas.height=540; art.append(canvas);
      return {section,screen,steps,canvas,active:-1,num:screen.querySelector(".q-demo-value"),label:screen.querySelector(".q-demo-label"),counter:screen.querySelector(".q-demo-counter"),track:screen.querySelector(".q-demo-progress span")};
    });
    function draw(story,mode) {
      const {canvas}=story, c=canvas.getContext("2d"), W=720,H=540;
      if (!c) return;
      c.clearRect(0,0,W,H);
      if (mode==="photo") return;
      const blue="#8bdcff", pale="#d6f4ff", gold="#ffd58a";
      const line=(a,b,x,y,color,width=1.5)=>{c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=width;c.stroke()};
      const dot=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();};
      c.save();
      if(mode==="network"||mode==="result"){
        const count=mode==="network"?38:20, pts=[];
        for(let i=0;i<count;i++){
          const a=i*2.399963,rad=40+((i*47)%119);
          const group=i%2, cluster=mode==="result"?(group?136:-136):0;
          pts.push([W/2+Math.cos(a)*rad+cluster,185+Math.sin(a)*rad*.82,group]);
        }
        for(let i=0;i<pts.length;i++) for(let j=i+1;j<pts.length;j++){
          const p=pts[i],q=pts[j];const d=Math.hypot(p[0]-q[0],p[1]-q[1]);
          if(d<96&&(mode==="network"||p[2]===q[2]))line(p[0],p[1],q[0],q[1],"rgba(157,220,249,.42)");
        }
        for(let i=0;i<count;i++){
          const [x,y,g]=pts[i],color=mode==="result"&&g?gold:blue;
          dot(x,y,10,color+"24");dot(x,y,i%6===0?6:3.7,color);
        }
      } else if(mode==="circuit") {
        const isAsfv=story.section.id==="case-asfv",n=isAsfv?20:8,y0=40,dy=isAsfv?14:35;
        c.font="12px monospace";c.textAlign="right";c.fillStyle=pale;
        for(let i=0;i<n;i++){
          const y=y0+i*dy;line(96,y,635,y,"rgba(178,231,255,.65)",1.1);
          if(!isAsfv||i===0||i===n-1||i===9)c.fillText("q"+(i+1),84,y+4);
          for(let j=0;j<3;j++){
            const x=145+j*170+((i+j)%3)*22; c.fillStyle=j===1?"#f5c777":"#89d6fb";c.fillRect(x,y-5,16,10);
          }
        }
        for(let k=0;k<5;k++){const j=(k*3)%(n-1),x=380+(k%3)*24,y=y0+j*dy;line(x,y,x,y+dy,blue,2);dot(x,y,3,pale);dot(x,y+dy,3,pale);}
        c.textAlign="center";c.font="14px monospace";c.fillStyle=pale;c.fillText(story.section.id==="case-mrna"?"QUANTUM OPTIMIZATION  ·  QPU":"QUBO  ·  QAOA  ·  QPU",W/2,340);
      } else if (mode==="sequence"){
        const letters="ACGU", rows=5,cols=16;
        c.font="bold 15px monospace"; c.textAlign="center";
        for(let r=0;r<rows;r++) for(let i=0;i<cols;i++){
          const x=78+i*36,y=62+r*54,selected=(i+r)%5===0;
          c.fillStyle=selected?"#ffd58a":"#83cef3";c.fillRect(x,y,26,29);
          c.fillStyle="#153750";c.fillText(letters[(i*7+r*3)%4],x+13,y+20);
        }
      }
      c.restore();
    }
    function setStep(story,i){
      if(story.active===i||!story.steps[i])return;
      const step=story.steps[i];story.active=i;story.steps.forEach((el,j)=>el.classList.toggle("is-current",i===j));
      story.screen.dataset.mode=step.dataset.mode;
      story.num.textContent=step.dataset.value;
      story.label.textContent=en?step.dataset.labelEn:step.dataset.label;
      story.counter.textContent=String(i+1).padStart(2,"0")+" / "+String(story.steps.length).padStart(2,"0");
      story.track.style.width=((i+1)/story.steps.length*100)+"%";
      draw(story,step.dataset.mode);
    }
    stories.forEach(s=>setStep(s,0));
    const progress=document.createElement("div");progress.className="q-scroll-progress";progress.setAttribute("aria-hidden","true");if(!reduce.matches)document.body.append(progress);
    const hero=document.querySelector(".hero"),figure=hero?.querySelector(".figure");
    let queued=false;
    function render(){
      queued=false;
      const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
      progress.style.transform="scaleX("+Math.max(0,Math.min(1,window.scrollY/max))+")";
      if(!reduce.matches&&figure&&hero)figure.style.setProperty("--hero-shift",Math.min(25,Math.max(0,window.scrollY)*.055)+"px");
      const mobile=window.innerWidth<=760,target=window.innerHeight*(mobile ? .73 : .54);
      stories.forEach(story=>{
        const bounds=story.section.getBoundingClientRect();
        if(bounds.bottom<0||bounds.top>window.innerHeight)return;
        let nearest=0,distance=Infinity;
        story.steps.forEach((el,i)=>{const r=el.getBoundingClientRect(),d=Math.abs((r.top+r.bottom)/2-target);if(d<distance){distance=d;nearest=i;}});
        setStep(story,nearest);
      });
    }
    function queue(){if(!queued){queued=true;requestAnimationFrame(render);}}
    window.addEventListener("scroll",queue,{passive:true});window.addEventListener("resize",queue);queue();
    if (!reduce.matches && "IntersectionObserver" in window) {
      document.documentElement.classList.add("q-motion");
      const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("q-visible");observer.unobserve(entry.target);}}),{threshold:0.08,rootMargin:"0px 0px 20px 0px"});
      function observe(){
        document.querySelectorAll("main .block .sec-head, main .block .two-col > div, #research-preview .topic, #activity-preview .event-card, .q-demo-head, .q-demo-step").forEach((el,i)=>{
          if(el.classList.contains("q-reveal")||el.getBoundingClientRect().top<window.innerHeight*.85)return;
          el.classList.add("q-reveal");el.style.setProperty("--reveal-delay",((i%3)*65)+"ms");observer.observe(el);
        });
      }
      observe();new MutationObserver(observe).observe(document.querySelector("main"),{childList:true,subtree:true});
    }
    reduce.addEventListener?.("change",()=>{if(reduce.matches){document.documentElement.classList.remove("q-motion");progress.remove();}});
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();
