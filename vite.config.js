import {defineConfig,loadEnv} from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig(({mode})=>{
 const env=loadEnv(mode,process.cwd(),"");
 let authOrigin="";
 try{const url=new URL(env.VITE_SUPABASE_URL);if(url.protocol==="https:"&&url.hostname.endsWith(".supabase.co"))authOrigin=url.origin}catch{}
 const policy="default-src 'self'; script-src 'self' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; worker-src blob:; connect-src 'self' "+authOrigin+"; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'";
 const devPolicy=policy.replace("script-src 'self'","script-src 'self' 'unsafe-inline'").replace("connect-src 'self'","connect-src 'self' ws://127.0.0.1:* ws://localhost:*");
 const proxy={"/api":{target:process.env.YUKTI_API_URL||"http://127.0.0.1:8787",changeOrigin:false}};
 return {plugins:[react()],base:"/",build:{rollupOptions:{output:{manualChunks(id){if(id.includes("/node_modules/@supabase/"))return "supabase";if(id.includes("/node_modules/react/")||id.includes("/node_modules/react-dom/")||id.includes("/node_modules/scheduler/"))return "react";}}}},server:{headers:{"Content-Security-Policy":devPolicy},proxy,fs:{deny:[".env",".env.*","*.{crt,pem,key}","**/.git/**","**/server/**","**/data/**"]}},preview:{headers:{"Content-Security-Policy":policy},proxy}};
});
