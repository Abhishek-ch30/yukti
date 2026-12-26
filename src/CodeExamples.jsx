import React,{useEffect,useRef,useState} from 'react';
import {run} from './runner.js';

export default function CodeExamples({examples,code}){
 const variants=examples?.variants||[code];
 const [index,setIndex]=useState(0),[copied,setCopied]=useState(false),[running,setRunning]=useState(false),[result,setResult]=useState(null);
 const cancel=useRef(null),active=useRef(true),copyTimer=useRef(null),snippet=variants[index];
 useEffect(()=>{active.current=true;return()=>{active.current=false;cancel.current?.();clearTimeout(copyTimer.current)}},[]);
 function choose(i){cancel.current?.();setIndex(i);setRunning(false);setCopied(false);setResult(null)}
 async function copy(){try{await navigator.clipboard.writeText(snippet.text);setCopied(true);clearTimeout(copyTimer.current);copyTimer.current=setTimeout(()=>setCopied(false),1400)}catch{setCopied(false)}}
 function execute(){setResult(null);setRunning(true);try{cancel.current=run(snippet.text,'null',value=>{cancel.current=null;if(active.current){setResult(value);setRunning(false)}})}catch(e){setResult({ok:false,error:e.message});setRunning(false)}}
 const output=result?.logs?.map(v=>typeof v==='string'?v:JSON.stringify(v)).join('\n');
 return <div className="multilingual-code">{examples?.description&&<p className="code-purpose">{examples.description}</p>}<div className="reader-code"><div className="language-code-toolbar"><div className="language-tabs" role="group" aria-label="Programming language">{variants.map((v,i)=><button key={v.language} aria-pressed={index===i} onClick={()=>choose(i)}>{v.language}</button>)}</div><button type="button" className="copy-example" onClick={copy}>{copied?'Copied':'Copy code'}</button></div><pre tabIndex={0}><code>{snippet.text}</code></pre></div>{examples&&<div className="example-output"><div><b>Expected output</b><pre>{examples.expected}</pre></div>{snippet.language==='JavaScript'&&<button className="learning-button accent" disabled={running} onClick={execute}>{running?'Running…':'Run example'}</button>}</div>}{result&&<div className="example-output actual-output" role="status"><div><b>{result.ok?'Program output':'Execution error'}</b><pre>{result.ok?output||JSON.stringify(result.result):result.error}</pre></div>{result.ok&&examples&&<span className={output?.trim()===examples.expected.trim()?'output-pass':'output-fail'}>{output?.trim()===examples.expected.trim()?'Matches expected output':'Check output'}</span>}</div>}{code?.lines?.length>0&&index===0&&<><h3>How the algorithm works</h3><ol className="code-explanation">{code.lines.map((line,i)=><li key={i}>{line}</li>)}</ol></>}</div>;
}
