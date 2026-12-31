(() => {
  "use strict";
  const cover=document.getElementById("cover");
  const story=document.getElementById("story");
  const begin=document.getElementById("begin-story");
  const replay=document.getElementById("replay-story");
  const scenes=[...document.querySelectorAll(".scene")];
  const progress=document.getElementById("progress-fill");
  const count=document.getElementById("scene-count");
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Each duration gives the recipient enough time to read the full message.
  const timeline=[
    {name:"lantern",duration:4500},
    {name:"note",duration:8000},
    {name:"promise",duration:11500},
    {name:"toast",duration:10000},
    {name:"memory",duration:10500},
    {name:"manifest",duration:9000},
    {name:"finale",duration:12500}
  ];
  const total=timeline.reduce((sum,scene)=>sum+scene.duration,0);
  const state={running:false,started:0,current:-1,raf:0,timeout:0,pausedAt:0,elapsedBeforePause:0};

  function activeScene(index){
    if(index===state.current)return;
    state.current=index;
    scenes.forEach((scene,i)=>{
      const active=i===index;
      scene.classList.toggle("is-active",active);
      scene.setAttribute("aria-hidden",active?"false":"true");
    });
    const name=timeline[index]?.name;
    if(window.NewYearFireworks){
      if(name==="promise")window.NewYearFireworks.setScene("promise");
      else if(name==="finale")window.NewYearFireworks.setScene("finale");
      else if(name==="note"||name==="toast"||name==="memory"||name==="manifest")window.NewYearFireworks.setScene("reading");
      else window.NewYearFireworks.setScene("quiet");
    }
    count.textContent=String(index+1).padStart(2,"0")+" / "+String(timeline.length).padStart(2,"0");
  }

  function elapsedNow(){
    return state.elapsedBeforePause+(performance.now()-state.started);
  }
  function finish(){
    state.running=false;
    cancelAnimationFrame(state.raf);
    progress.style.transform="scaleX(1)";
    activeScene(timeline.length-1);
    if(window.NewYearFireworks)window.NewYearFireworks.setScene("finale");
  }
  function tick(){
    if(!state.running)return;
    const elapsed=elapsedNow();
    if(elapsed>=total){finish();return;}
    let cursor=0,index=0;
    for(let i=0;i<timeline.length;i++){
      if(elapsed<cursor+timeline[i].duration){index=i;break;}
      cursor+=timeline[i].duration;
    }
    activeScene(index);
    progress.style.transform="scaleX("+Math.min(1,elapsed/total).toFixed(4)+")";
    state.raf=requestAnimationFrame(tick);
  }
  function start(){
    cancelAnimationFrame(state.raf);
    state.running=true;state.current=-1;state.elapsedBeforePause=0;
    state.started=performance.now();
    cover.classList.add("is-leaving");
    story.classList.remove("is-hidden");
    story.setAttribute("aria-hidden","false");
    progress.style.transform="scaleX(0)";
    activeScene(0);
    if(window.NewYearFireworks)window.NewYearFireworks.setScene("quiet");
    // Small fade between cover and the first lantern scene.
    setTimeout(()=>cover.classList.add("is-hidden"),reduced?10:520);
    state.raf=requestAnimationFrame(tick);
  }
  function replayStory(){
    cover.classList.add("is-hidden");
    cover.classList.remove("is-leaving");
    story.classList.remove("is-hidden");
    story.classList.add("story-restarting");
    window.setTimeout(()=>{
      story.classList.remove("story-restarting");
      start();
    },reduced?10:180);
  }
  function pause(){
    if(!state.running)return;
    state.elapsedBeforePause=elapsedNow();
    state.running=false;
    cancelAnimationFrame(state.raf);
  }
  function resume(){
    if(state.running||state.elapsedBeforePause>=total)return;
    state.started=performance.now();
    state.running=true;
    state.raf=requestAnimationFrame(tick);
  }
  begin.addEventListener("click",start);
  replay.addEventListener("click",replayStory);
  document.addEventListener("visibilitychange",()=>document.hidden?pause():resume());
  if(reduced){
    // Respect reduced-motion: keep the same scene order and reading time,
    // while CSS collapses the movement to near-instant transitions.
  }
})();