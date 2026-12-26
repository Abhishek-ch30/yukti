import {useEffect,useState} from "react";

const clamp=(value,min=0,max=1)=>Math.min(max,Math.max(min,value));

/**
 * Public-page motion controller. Continuous offsets are written directly to
 * decorative DOM layers; React state changes only for discrete section/step
 * changes. The algorithm remains deterministic and manually controllable.
 */
export function useLandingMotion(ref,frameCount,scrollMode){
 const [state,setState]=useState({active:"home",stage:0,previewIndex:0});
 useEffect(()=>{
  const root=ref.current;
  if(!root)return;
  const motionQuery=matchMedia("(prefers-reduced-motion: reduce)");
  const desktopQuery=matchMedia("(min-width: 900px)");
  const fineQuery=matchMedia("(hover: hover) and (pointer: fine)");
  const nav=root.querySelector(".publicnav");
  const hero=root.querySelector("#home");
  const art=root.querySelector(".hero-art");
  const rail=root.querySelector(".hero-rail");
  const grid=root.querySelector(".algorithm-canvas");
  const stage=root.querySelector(".feature-stage");
  const track=root.querySelector(".feature-track");
  const visual=root.querySelector(".showcase-visual");
  const sections=["home","experience","method","subjects"].map(id=>root.querySelector("#"+id)).filter(Boolean);
  const chapters=[...root.querySelectorAll("[data-chapter]")];
  const revealNodes=[...root.querySelectorAll("[data-reveal]")];
  let frame=0,pointerFrame=0,mouse=null,observer=null;
  const reduced=()=>motionQuery.matches;
  const depth=()=>scrollMode&&!reduced()&&desktopQuery.matches;
  function setupReveal(){
   observer?.disconnect();
   revealNodes.forEach(el=>{el.classList.remove("reveal-ready");el.classList.add("revealed")});
  }
  function resetDepth(){
   art.style.removeProperty("--parallax-y");
   rail.style.removeProperty("--parallax-y");
   grid.style.removeProperty("--grid-y");
   visual.style.removeProperty("--visual-grid-y");
   art.style.setProperty("--tilt-x","0deg");
   art.style.setProperty("--tilt-y","0deg");
   art.style.setProperty("--tilt-light-x","50%");
   art.style.setProperty("--tilt-light-y","50%");
  }
  function update(){
   frame=0;
   const vh=innerHeight, limit=Math.max(1,document.documentElement.scrollHeight-vh);
   nav.style.setProperty("--scroll-progress",String(clamp(scrollY/limit)));
   const offset=nav.getBoundingClientRect().height+Math.min(160,vh*.22);
   let active="home";
   for(const section of sections)if(section.getBoundingClientRect().top<=offset)active=section.id;
   const nearest=chapters.map((chapter,index)=>{
    const box=chapter.getBoundingClientRect();
    return {index,distance:Math.abs(box.top+box.height/2-vh*.5)};
   }).sort((a,b)=>a.distance-b.distance)[0];
   const heroBox=hero.getBoundingClientRect(), stageBox=stage.getBoundingClientRect();
   if(depth()){
    const travel=clamp(-heroBox.top/(heroBox.height||1));
    art.style.setProperty("--parallax-y",(-24*travel).toFixed(2)+"px");
    rail.style.setProperty("--parallax-y",(18*travel).toFixed(2)+"px");
    grid.style.setProperty("--grid-y",(38*travel).toFixed(2)+"px");
    const labTravel=clamp((vh-stageBox.top)/(vh+stageBox.height));
    visual.style.setProperty("--visual-grid-y",(labTravel*42-21).toFixed(2)+"px");
   }else resetDepth();
   // The preview scrolls from its first to last frame while the stage crosses
   // the viewport. Manual controls release the scroll lock.
   const visible=stageBox.bottom>0&&stageBox.top<vh;
   const trackBox=track.getBoundingClientRect();
   const progress=scrollMode&&depth()?clamp((nav.getBoundingClientRect().height+30-trackBox.top)/Math.max(1,trackBox.height-stageBox.height)):clamp((vh*.76-stageBox.top)/(stageBox.height+vh*.16));
   visual.style.setProperty("--camera-x","0deg");
   visual.style.setProperty("--camera-y","0deg");
   visual.style.setProperty("--camera-scale","1");
   stage.style.setProperty("--scene-progress",String(reduced()?0:progress));
   setState(previous=>{
    const previewIndex=scrollMode&&depth()&&visible?Math.min(frameCount-1,Math.floor(progress*frameCount)):previous.previewIndex;
    const next={active,stage:nearest?.index??previous.stage,previewIndex};
    return previous.active===next.active&&previous.stage===next.stage&&previous.previewIndex===next.previewIndex?previous:next;
   });
  }
  function queue(){if(!frame)frame=requestAnimationFrame(update)}
  function applyTilt(){
   pointerFrame=0;
   if(!mouse||!depth()||!fineQuery.matches)return;
   const box=art.getBoundingClientRect();
   const x=clamp((mouse.x-box.left)/box.width),y=clamp((mouse.y-box.top)/box.height);
   art.style.setProperty("--tilt-x",((.5-y)*7.5).toFixed(2)+"deg");
   art.style.setProperty("--tilt-y",((x-.5)*9).toFixed(2)+"deg");
   art.style.setProperty("--tilt-light-x",(x*100).toFixed(1)+"%");
   art.style.setProperty("--tilt-light-y",(y*100).toFixed(1)+"%");
  }
  function pointerMove(event){
   if(!depth()||!fineQuery.matches)return;
   mouse={x:event.clientX,y:event.clientY};
   if(!pointerFrame)pointerFrame=requestAnimationFrame(applyTilt);
  }
  function pointerLeave(){
   mouse=null;cancelAnimationFrame(pointerFrame);pointerFrame=0;
   art.style.setProperty("--tilt-x","0deg");art.style.setProperty("--tilt-y","0deg");
   art.style.setProperty("--tilt-light-x","50%");art.style.setProperty("--tilt-light-y","50%");
  }
  function preferenceChanged(){setupReveal();resetDepth();queue()}
  setupReveal();
  addEventListener("scroll",queue,{passive:true});addEventListener("resize",queue,{passive:true});addEventListener("hashchange",queue);
  art.addEventListener("pointermove",pointerMove,{passive:true});art.addEventListener("pointerleave",pointerLeave);
  art.addEventListener("focusin",pointerLeave);
  motionQuery.addEventListener("change",preferenceChanged);desktopQuery.addEventListener("change",preferenceChanged);
  queue();
  return()=>{
   observer?.disconnect();cancelAnimationFrame(frame);cancelAnimationFrame(pointerFrame);
   removeEventListener("scroll",queue);removeEventListener("resize",queue);removeEventListener("hashchange",queue);
   art.removeEventListener("pointermove",pointerMove);art.removeEventListener("pointerleave",pointerLeave);art.removeEventListener("focusin",pointerLeave);
   motionQuery.removeEventListener("change",preferenceChanged);desktopQuery.removeEventListener("change",preferenceChanged);
   resetDepth();
  };
 },[ref,frameCount,scrollMode]);
 return state;
}
