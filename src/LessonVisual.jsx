import React,{useEffect,useRef,useState} from "react";
import {evaluateModel} from "./lesson-model.js";

const readable=value=>Number(value.toPrecision(4)).toLocaleString("en-IN",{maximumFractionDigits:6});
function relation(model){
 const {exponent:e,scale:s,offset:o}=model;
 switch(e){
 case -1:return "y = k / √(1 + x²)";
 case -2:return "y = k(1 − e⁻ˣ)";
 case -3:return "y = kx / (1 + x)";
 case -4:return "y = k / cos(x in degrees)";
 case -5:return "y = ke⁻ˣ";
 case -6:return "y = k / (c − x)";
 case -7:return "y = k / x";
 case -8:return "y = k / 2ˣ";
 case -9:return "y = exp[k(1/c − 1/x)]";
 case -10:return "y = exp(kx)";
 case -11:return "y = 100(1 − k/x)";
 case -12:return "y = kx(x − 1)";
 default:return "y = "+readable(s)+(e===1?"x":" × x^"+e)+(o?o>0?" + "+readable(o):" − "+readable(-o):"");
 }
}
function EquationPlot({model,value,onChange}){
 const canvas=useRef(null);
 useEffect(()=>{
  const element=canvas.current;
  if(!element)return;
  function draw(){
   const bounds=element.getBoundingClientRect(),width=Math.max(100,bounds.width),height=Math.max(120,bounds.height),ratio=Math.min(2,devicePixelRatio||1);
   element.width=Math.round(width*ratio);element.height=Math.round(height*ratio);
   const ctx=element.getContext("2d");ctx.scale(ratio,ratio);
   const dark=document.body.classList.contains("dark"),ink=dark?"#bbb6d6":"#656377",accent=dark?"#c7bbff":"#6252d8",grid=dark?"#474154":"#e5e0f4";
   const samples=Array.from({length:161},(_,i)=>{const x=model.min+(model.max-model.min)*i/160;return {x,y:evaluateModel(model,x)}}).filter(p=>Number.isFinite(p.y));
   if(!samples.length)return;
   const low=Math.min(0,...samples.map(p=>p.y)),high=Math.max(0,...samples.map(p=>p.y)),span=high-low||1,pad={left:62,right:18,top:17,bottom:38};
   const w=width-pad.left-pad.right,h=height-pad.top-pad.bottom,px=x=>pad.left+(x-model.min)/(model.max-model.min||1)*w,py=y=>pad.top+(high-y)/span*h;
   ctx.font="11px Inter, Arial";ctx.textBaseline="middle";ctx.lineWidth=1;ctx.strokeStyle=grid;ctx.fillStyle=ink;ctx.textAlign="right";
   for(let i=0;i<=4;i++){const v=low+span*i/4,y=py(v);ctx.beginPath();ctx.moveTo(pad.left,y);ctx.lineTo(width-pad.right,y);ctx.stroke();ctx.fillText(readable(v),pad.left-8,y);}
   ctx.textAlign="center";for(let i=0;i<=4;i++){const x=model.min+(model.max-model.min)*i/4;ctx.fillText(readable(x),px(x),height-pad.bottom/2)}
   const gradient=ctx.createLinearGradient(0,pad.top,0,pad.top+h);gradient.addColorStop(0,dark?"rgba(153,137,255,.26)":"rgba(128,109,239,.24)");gradient.addColorStop(1,"rgba(128,109,239,0)");
   ctx.beginPath();ctx.moveTo(px(samples[0].x),py(0));samples.forEach(p=>ctx.lineTo(px(p.x),py(p.y)));ctx.lineTo(px(samples.at(-1).x),py(0));ctx.closePath();ctx.fillStyle=gradient;ctx.fill();
   ctx.beginPath();samples.forEach((p,i)=>i?ctx.lineTo(px(p.x),py(p.y)):ctx.moveTo(px(p.x),py(p.y)));ctx.strokeStyle=accent;ctx.lineWidth=2.5;ctx.stroke();
   const y=py(evaluateModel(model,value)),x=px(value);ctx.setLineDash([4,4]);ctx.strokeStyle=accent;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,pad.top);ctx.lineTo(x,height-pad.bottom);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.fillStyle=accent;ctx.fill();ctx.strokeStyle=dark?"#242137":"#fff";ctx.lineWidth=2;ctx.stroke();
  }
  draw();const resize=new ResizeObserver(draw);resize.observe(element);const theme=new MutationObserver(draw);theme.observe(document.body,{attributes:true,attributeFilter:["class"]});return()=>{resize.disconnect();theme.disconnect()};
 },[model,value]);
 function select(event){const rect=event.currentTarget.getBoundingClientRect(),fraction=Math.min(1,Math.max(0,(event.clientX-rect.left-62)/(rect.width-80)));const input=model.min+fraction*(model.max-model.min);onChange(Math.min(model.max,Math.max(model.min,model.min+Math.round((input-model.min)/model.step)*model.step)))}
 return <canvas ref={canvas} className="equation-plot" role="img" aria-label={model.output+" against "+model.input+". Active point "+readable(value)+", "+readable(evaluateModel(model,value))} onClick={select}/>;
}

export function LessonVisual({model,context}){
 const [value,setValue]=useState(model.min+Math.floor((model.max-model.min)/(2*model.step))*model.step);
 const output=evaluateModel(model,value),comparison=value<model.max?Math.min(model.max,value+model.step):Math.max(model.min,value-model.step),change=evaluateModel(model,comparison);
 const difference=change-output,direction=Math.abs(difference)<1e-9?"stays the same":difference>0?"increases":"decreases";
 return <section className="concept-visual equation-model"><header className="model-heading"><div><span className="learning-kicker">Response curve</span><h3>{model.output}</h3></div><code>{relation(model)}</code></header><div className="model-readouts"><div><small>{model.input}</small><strong>{readable(value)}</strong></div><div className="visual-reading"><small>{model.output}</small><strong>{readable(output)}</strong></div><div><small>Nearby response</small><strong>{readable(change)}</strong></div></div><div className="model-plot-surface"><span className="model-axis-title">{model.output}</span><EquationPlot model={model} value={value} onChange={setValue}/><span className="model-axis-caption">{model.input}</span></div><div className="model-slider"><label htmlFor="model-input">{model.input} <b>{readable(value)}</b></label><input id="model-input" type="range" min={model.min} max={model.max} step={model.step} value={value} onChange={e=>setValue(Number(e.target.value))}/><div><span>{readable(model.min)}</span><span>{readable(model.max)}</span></div></div><div className="guided-explanation" aria-live="polite"><h3>What is happening?</h3><p>Move the input from {readable(value)} to {readable(comparison)}. The response {direction}{Math.abs(difference)>1e-9?" by "+readable(Math.abs(difference)):""}, from {readable(output)} to {readable(change)}; all other model parameters remain fixed.</p>{context&&<p>{context}</p>}</div></section>;
}
