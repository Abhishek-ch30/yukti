import {spawn} from "node:child_process";
import {resolve} from "node:path";
import {loadEnv} from "vite";
const root=process.cwd(),config=loadEnv("development",root,"");
const url=config.VITE_SUPABASE_URL,key=config.VITE_SUPABASE_PUBLISHABLE_KEY;
if(!url||!key){console.error("Set the public Supabase configuration in .env.local.");process.exit(1)}
const children=[];
let stopping=false;
function stop(code=0){if(stopping)return;stopping=true;children.forEach(child=>child.kill());process.exitCode=code}
function start(file,args=[],env={},nodeArgs=[]){
 const child=spawn(process.execPath,[...nodeArgs,resolve(file),...args],{cwd:root,env:{...process.env,...env},stdio:"inherit",windowsHide:true});
 children.push(child);child.on("exit",code=>{if(!stopping){console.error("Yukti service stopped.");stop(code||1)}});
}
for(const signal of ["SIGINT","SIGTERM"])process.on(signal,()=>stop());
async function wait(url){for(let i=0;i<100;i++){if(stopping)throw Error();try{if((await fetch(url)).ok)return}catch{}await new Promise(r=>setTimeout(r,200))}throw Error()}
try{
 start("server/index.js",[],{YUKTI_SUPABASE_URL:url,YUKTI_SUPABASE_PUBLISHABLE_KEY:key,YUKTI_API_PORT:"8787",DATABASE_URL:config.DATABASE_URL||"",YUKTI_JUDGE_ENABLED:config.YUKTI_JUDGE_ENABLED||"0"},["--watch"]);
 await wait("http://127.0.0.1:8787/api/health");
 start("node_modules/vite/bin/vite.js",["--host","127.0.0.1","--port","3000","--strictPort"]);
}catch{console.error("Yukti startup failed. Check service configurations and available ports.");stop(1)}
