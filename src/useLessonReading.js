import {useEffect,useRef} from 'react';

// Approximate foreground reading, with idle detection and no automatic completion credits.
export function useLessonReading(topicId,recordReading){
 const latest=useRef(recordReading),flush=useRef(async()=>{});
 latest.current=recordReading;
 useEffect(()=>{
  if(!latest.current)return;
  let seconds=0,last=performance.now(),interaction=last,visited=false,disposed=false;
  let queue=Promise.resolve();
  function tick(){
   const now=performance.now(),elapsed=Math.min(2,Math.max(0,(now-last)/1000));last=now;
   if(document.visibilityState==='visible'&&document.hasFocus()&&now-interaction<90000)seconds+=elapsed;
  }
  function send(){
   tick();const amount=Math.min(20,Math.floor(seconds));
   if(visited&&amount===0)return queue;
   const visit=latest.current;if(!visit)return queue;
   visited=true;seconds-=amount;
   const requestId=crypto.randomUUID();
   queue=queue.then(async()=>{try{await visit(topicId,amount,requestId)}catch{if(!disposed){try{await visit(topicId,amount,requestId)}catch{}}}});
   return queue;
  }
  function active(){tick();interaction=performance.now()}
  function visibility(){tick();if(document.visibilityState==='hidden')send();else{last=performance.now();interaction=last}}
  flush.current=send;send();
  const timer=setInterval(()=>{tick();if(seconds>=15)send()},1000);
  const events=['pointerdown','keydown','scroll','touchstart'];
  events.forEach(name=>window.addEventListener(name,active,{passive:true,capture:true}));
  document.addEventListener('visibilitychange',visibility);
  return()=>{clearInterval(timer);events.forEach(name=>window.removeEventListener(name,active,true));document.removeEventListener('visibilitychange',visibility);send();disposed=true;flush.current=async()=>{}};
 },[topicId]);
 return ()=>flush.current();
}
