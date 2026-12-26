'use strict';
import {instrument} from "./instrument.js";
  const examples={
    binary:{title:'Binary search',input:'{"a":[2,5,8,12,16,23,38],"target":16}',code:`const { a, target } = input;
let low = 0, high = a.length - 1;
while (low <= high) {
  const mid = Math.floor((low + high) / 2);
  trace({ low, high, mid, a });
  if (a[mid] === target) return mid;
  if (a[mid] < target) low = mid + 1;
  else high = mid - 1;
}
return -1;`},
    sort:{title:'Bubble sort',input:'[6,2,8,3,5]',code:`const a = [...input];
for (let i = 0; i < a.length - 1; i++) {
  for (let j = 0; j < a.length - i - 1; j++) {
    trace({ i, j, a });
    if (a[j] > a[j + 1]) {
      [a[j], a[j + 1]] = [a[j + 1], a[j]];
      trace({ i, j, a });
    }
  }
}
return a;`},
    recursion:{title:'Recursion',input:'5',code:`function factorial(n) {
  trace({ n });
  if (n <= 1) return 1;
  const result = n * factorial(n - 1);
  trace({ n, result });
  return result;
}
return factorial(input);`}
  };
  function run(code,input,onFinish){
    if(code.length>12000)throw Error("Code is limited to 12,000 characters.");
    if(!code.trim())throw Error("Enter code first.");
    if(input.length>100000)throw Error("Input is limited to 100,000 characters.");
    let value;try{value=JSON.parse(input)}catch{throw Error("Input must be valid JSON.")}
    const traced=instrument(code);
    const frame=document.createElement("iframe"),token=crypto.randomUUID();
    frame.sandbox="allow-scripts";frame.hidden=true;frame.title="Isolated code runner";
    frame.src=new URL("runner-host.html",document.baseURI).href;
    let finished=false;
    const timeout=setTimeout(()=>end({ok:false,error:"Execution stopped after 2 seconds.",frames:[],logs:[]}),5000);
    function end(result){if(finished)return;finished=true;clearTimeout(timeout);removeEventListener("message",message);frame.remove();onFinish(result)}
    function message(event){
      if(event.source!==frame.contentWindow||event.data?.kind!=="yukti-run-result"||event.data.token!==token)return;
      const result=event.data.result;
      end(result&&typeof result.ok==="boolean"?result:{ok:false,error:"Invalid runner response.",frames:[],logs:[]});
    }
    addEventListener("message",message);
    frame.addEventListener("load",()=>frame.contentWindow.postMessage({kind:"run",token,code:traced.source,hook:traced.hook,input:value},"*"),{once:true});
    document.body.append(frame);
    return ()=>end({ok:false,error:"Execution stopped.",frames:[],logs:[]});
  }
export {examples,run};
