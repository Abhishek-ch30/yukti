import React,{useEffect,useState} from "react";
import {binary,bubble,schedule,parseList} from "./learning.js";
const defaults={binary:"2,5,8,12,16,23,38",sort:"6,2,8,3,5",cpu:"4,3,6,2"};
const names={binary:"Binary search",sort:"Bubble sort",cpu:"CPU scheduling"};
const notes={binary:"Binary search requires ascending sorted values. Duplicates are allowed.",sort:"Compare adjacent values and swap out-of-order pairs.",cpu:"Non-preemptive scheduling with positive burst times. Each process is available at time zero."};
function simulate(type,raw,target,algorithm){
 const values=parseList(raw,{positive:type==="cpu",sorted:type==="binary"});
 if(type==="binary"){
  if(!/^[-+]?\d+$/.test(target.trim()))throw Error("Enter a whole-number target.");
  return binary(values,Number(target));
 }
 return type==="sort"?bubble(values):schedule(values,algorithm);
}
export default function VisualLab({type,setType}){
 const [inputs,setInputs]=useState(defaults),[target,setTarget]=useState("16"),[algorithm,setAlgorithm]=useState("fcfs"),[speed,setSpeed]=useState(700);
 const [frames,setFrames]=useState(()=>simulate(type,defaults[type],"16","fcfs")),[step,setStep]=useState(0),[playing,setPlaying]=useState(false),[error,setError]=useState("");
 function build(nextType=type){
  setPlaying(false);
  try{setFrames(simulate(nextType,inputs[nextType],target,algorithm));setStep(0);setError("")}
  catch(e){setError(e.message)}
 }
 useEffect(()=>{
  if(!playing)return;
  const timer=setInterval(()=>setStep(previous=>Math.min(previous+1,frames.length-1)),speed);
  return()=>clearInterval(timer);
 },[playing,speed,frames.length]);
 useEffect(()=>{if(playing&&step===frames.length-1)setPlaying(false)},[step,playing,frames.length]);
 function switchType(next){
  setType(next);setPlaying(false);setStep(0);
  try{setFrames(simulate(next,inputs[next],target,algorithm));setError("")}
  catch(e){setFrames(simulate(next,defaults[next],"16","fcfs"));setError("Preview reset. "+e.message)}
 }
 function move(i){setPlaying(false);setStep(Math.max(0,Math.min(i,frames.length-1)))}
 const f=frames[step],comparisons=frames.slice(0,step+1).filter(frame=>frame.line===(type==="binary"?4:3)).length,swaps=frames.slice(0,step+1).filter(frame=>frame.line===4).length;
 const maxMagnitude=Math.max(1,...f.values.map(Math.abs)),signed=f.values.some(n=>n<0);
 return <><div className="algorithm-toolbar"><h2>Algorithm playground</h2><a className="learning-button outline" href="#code">Open Code Studio</a></div>
 <div className="tabs">{Object.entries(names).map(([id,label])=><button key={id} className={"tab "+(type===id?"active":"")} data-lab={id} onClick={()=>switchType(id)}>{label}</button>)}</div>
 <div className="lab-layout"><div className="card"><div className="heading"><h2>{names[type]}</h2><span id="labStep" className="tag">{step+1} / {frames.length}</span></div>
 {type!=='cpu'&&<div className="algorithm-metrics"><span>Comparisons <b>{comparisons}</b></span>{type==='sort'?<span>Swaps <b>{swaps}</b></span>:<><span>Left <b>{f.low}</b></span><span>Mid <b>{f.mid??'—'}</b></span><span>Right <b>{f.high}</b></span></>}<span className="algorithm-complexity">{type==='binary'?'O(log n)':'O(n²)'} worst case</span></div>}
 <div id="labValues" className={'lab-values '+(type==='sort'?'sort-chart '+(signed?'signed-chart':''):'array-chart')} aria-label="Current data structure">{f.values.map((n,i)=>{const active=f.active.includes(i),found=f.found.includes(i),excluded=f.low!==undefined&&(i<f.low||i>f.high),pointers=type==='binary'?[f.low===i?'L':null,f.mid===i?'M':null,f.high===i?'R':null].filter(Boolean):[];return <div key={i} className={'cell '+(active?'active ':'')+(found?'found ':'')+(excluded?'dim':'')+(n<0?' negative':'')} style={type==='sort'?{'--bar-height':Math.max(2,Math.abs(n)/maxMagnitude*100)+'%'}:undefined}>{type==='sort'?<><div className="bar-column"><div className="value-bar"><b>{n}</b></div></div><small>{i}</small></>:<><div className="array-pointers">{pointers.map(p=><span key={p}>{p}</span>)}</div><b>{n}</b><small>{type==='cpu'?'P'+(i+1):i}</small></>}</div>})}</div>
 <div id="labTimeline" className="lab-timeline">{(f.timeline||[]).map(x=><span key={x.i} style={{flex:x.duration}}>P{x.i+1} ({x.start}–{x.end})</span>)}</div>
 <div className="lab-meta"><label htmlFor="labSlider">Step</label><input type="range" min={0} max={frames.length-1} value={step} id="labSlider" onChange={e=>move(Number(e.target.value))}/></div>
 <div className="labcontrols"><button className="button secondary" id="prevLab" disabled={step===0} onClick={()=>move(step-1)}>Previous</button><button className="button" id="playLab" onClick={()=>{if(!playing&&step===frames.length-1)setStep(0);setPlaying(!playing)}}>{playing?"Pause":"Play"}</button><button className="button secondary" id="nextLab" disabled={step===frames.length-1} onClick={()=>move(step+1)}>Next</button><button className="button secondary" id="resetLab" onClick={()=>move(0)}>Reset</button></div><div id="labTrace" className="trace" role="status">{f.message}</div></div>
 <form className="card" id="labForm" onSubmit={e=>{e.preventDefault();build()}}><h2>Experiment</h2><div className="field"><label htmlFor="labInput">{type==="cpu"?"Burst durations (all arrive at 0)":"Input array"}</label><input id="labInput" value={inputs[type]} onChange={e=>setInputs({...inputs,[type]:e.target.value})} required/></div>
 {type==="binary"&&<><div className="field"><label htmlFor="labTarget">Target</label><input type="number" step="1" id="labTarget" value={target} onChange={e=>setTarget(e.target.value)} required/></div><button type="button" className="textlink" id="sortInput" onClick={()=>{try{setInputs({...inputs,binary:parseList(inputs.binary).sort((a,b)=>a-b).join(",")});setError("")}catch(e){setError(e.message)}}}>Sort input</button></>}
 {type==="cpu"&&<div className="field"><label htmlFor="cpuAlgorithm">Scheduling algorithm</label><select id="cpuAlgorithm" value={algorithm} onChange={e=>setAlgorithm(e.target.value)}><option value="fcfs">First come, first served</option><option value="sjf">Shortest job first</option></select></div>}
 <div className="field"><label htmlFor="labSpeed">Playback speed</label><select id="labSpeed" value={speed} onChange={e=>{setPlaying(false);setSpeed(Number(e.target.value))}}><option value={1200}>Slow</option><option value={700}>Normal</option><option value={250}>Fast</option></select></div><button className="button">Run experiment</button><p id="labError" className="error" role="alert">{error}</p><div className="notice">{notes[type]}</div></form></div></>;
}
