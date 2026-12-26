  function workerMain(){
    self.onmessage=({data})=>{
      const send=self.postMessage.bind(self);
      const frames=[], logs=[];let traceBytes=0;
      function snapshot(value){
        const ancestors=[];
        const out=JSON.stringify(value,function(_key,val){
          if(typeof val==='bigint')return val+'n';
          if(typeof val==='undefined')return '[undefined]';
          if(typeof val==='function')return '[function]';
          if(typeof val==='object'&&val!==null){
            while(ancestors.length&&ancestors.at(-1)!==this)ancestors.pop();
            if(ancestors.includes(val))return '[circular]';
            ancestors.push(val);
          }
          return val;
        });
        if((out||'').length>100000)throw Error('Snapshot is too large.');
        return out===undefined?'[undefined]':JSON.parse(out);
      }
      function storeFrame(line,vars,kind){
        if(frames.length>=250)throw Error('Trace limit reached (250 steps).');
        const values=snapshot(vars);traceBytes+=JSON.stringify(values).length;
        if(traceBytes>2000000)throw Error('Trace memory limit reached. Use a smaller input.');
        frames.push({line,vars:values,logs:[...logs],kind});
      }
      function trace(vars){
        const stack=new Error().stack||'';
        const match=stack.match(/<anonymous>:(\d+):\d+/);
        storeFrame(match?Math.max(1,Number(match[1])-3):null,vars,'explicit');
      }
      function capture(line,reads){
        const vars=Object.create(null);
        for(const [name,read] of reads){try{vars[name]=read()}catch{/* Out-of-scope or uninitialized binding. */}}
        storeFrame(line,vars,'line');
      }
      try{
        const consoleProxy={log:(...args)=>{if(logs.length>=100)throw Error('Console output limit reached.');logs.push(...args.map(snapshot))}};
        const fn=new Function('input','trace','console',data.hook,'"use strict";\n'+data.code);
        const result=snapshot(fn(data.input,trace,consoleProxy,capture));
        send({ok:true,frames,logs,result});
      }catch(error){const match=String(error.stack||'').match(/<anonymous>:(\d+):\d+/);send({ok:false,frames,logs,error:String(error.message||error).slice(0,500),errorLine:match?Math.max(1,Number(match[1])-3):frames.at(-1)?.line||null})}
    };
  }

let used=false;
addEventListener("message",event=>{
 if(used||event.source!==parent||event.data?.kind!=="run")return;
 used=true;
 const {token,code,input,hook}=event.data;
 const send=result=>parent.postMessage({kind:"yukti-run-result",token,result},"*");
 let worker,url,finished=false,timer;
 function end(result){if(finished)return;finished=true;clearTimeout(timer);worker?.terminate();if(url)URL.revokeObjectURL(url);send(result)}
 try{
  url=URL.createObjectURL(new Blob(["("+workerMain.toString()+")()"],{type:"text/javascript"}));
  worker=new Worker(url);
  timer=setTimeout(()=>end({ok:false,error:"Execution stopped after 2 seconds.",frames:[],logs:[]}),2000);
  worker.onmessage=({data})=>end(data&&typeof data.ok==="boolean"?data:{ok:false,error:"Invalid runner response.",frames:[],logs:[]});
  worker.onerror=event=>{event.preventDefault();end({ok:false,error:event.message||"Worker could not start.",frames:[],logs:[]})};
  worker.postMessage({code,input,hook});
 }catch(error){end({ok:false,error:error.message,frames:[],logs:[]})}
});
