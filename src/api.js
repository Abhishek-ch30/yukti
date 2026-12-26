import {token} from "./supabaseClient.js";
export class ApiError extends Error {
 constructor(message,status,code){super(message);this.status=status;this.code=code}
}
let lastIdToken=null;
export async function api(path,{method="GET",body,signal}={}){
 const options={method,credentials:"omit",signal,headers:{Accept:"application/json"}};
 if(!["/catalog","/health"].includes(path)){
  const idToken=await token();
  if(idToken){lastIdToken=idToken;options.headers.Authorization="Bearer "+idToken}
  else lastIdToken=null;
 }
 if(body!==undefined){options.headers["Content-Type"]="application/json";options.body=JSON.stringify(body)}
 let response;
 try{response=await fetch("/api"+path,options)}catch(error){if(error.name==="AbortError")throw error;throw new ApiError("Unable to connect to the Yukti server. Try again.",0,"NETWORK")}
 let data;
 try{data=await response.json()}catch{throw new ApiError("The server returned an unexpected response.",response.status,"RESPONSE")}
 if(!response.ok)throw new ApiError(data.error?.message||"Request failed.",response.status,data.error?.code);
 return data;
}
export const getCatalog=()=>api("/catalog");
export const getWorkspaceCatalog=()=>api("/workspace/catalog");
export async function getSession(){try{return await api("/me")}catch(error){if(error.status===401)return null;throw error}}
export const createProfile=body=>api("/auth/profile",{method:"POST",body});
export const patchSettings=body=>api("/me/state",{method:"PATCH",body});
export const sendReading=(topicId,seconds,requestId)=>api("/me/reading",{method:"POST",body:{topicId,seconds,requestId}});
export const sendAttempt=(questionId,selected,requestId)=>api("/attempts",{method:"POST",body:{questionId,selected,requestId}});
export function flushOnPageHide(body){
 const serialized=JSON.stringify(body);
 if(!lastIdToken||serialized.length>60000)return;
 fetch("/api/me/state",{method:"PATCH",headers:{"Content-Type":"application/json",Authorization:"Bearer "+lastIdToken},credentials:"omit",body:serialized,keepalive:true}).catch(()=>{});
}
export function clearApiIdentity(){lastIdToken=null}
