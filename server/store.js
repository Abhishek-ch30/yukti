import pg from "pg";
import {readFileSync} from "node:fs";
import {AsyncLocalStorage} from "node:async_hooks";
import {openDatabase} from "./database.js";
const {Pool,types}=pg;
types.setTypeParser(20,value=>Number(value));

class SqliteStore {
 constructor(raw){this.raw=raw;this.context=new AsyncLocalStorage();this.queue=Promise.resolve()}
 acquire(fn){const next=this.queue.then(fn);this.queue=next.catch(()=>{});return next}
 prepare(sql){
  const statement=this.raw.prepare(sql);
  const execute=(method,args)=>this.context.getStore()?statement[method](...args):this.acquire(()=>statement[method](...args));
  return {get:(...args)=>execute("get",args),all:(...args)=>execute("all",args),run:(...args)=>execute("run",args)};
 }
 transaction(fn){return this.acquire(()=>this.context.run(true,async()=>{
  this.raw.exec("BEGIN IMMEDIATE");
  try{const result=await fn();this.raw.exec("COMMIT");return result}catch(error){this.raw.exec("ROLLBACK");throw error}
 }))}
 close(){return this.acquire(()=>this.raw.close())}
}
function pgSQL(sql){
 let index=0;
 sql=sql.replace(/\?/g,()=>"$"+(++index));
 if(/^INSERT OR IGNORE /i.test(sql))sql=sql.replace(/^INSERT OR IGNORE /i,"INSERT ")+" ON CONFLICT DO NOTHING";
 return sql;
}
class PostgresStore {
 constructor(connectionString){
  this.pool=new Pool({connectionString,ssl:{rejectUnauthorized:true,ca:readFileSync(process.env.YUKTI_DATABASE_CA||new URL("./supabase-ca.crt",import.meta.url),"utf8")},max:8,connectionTimeoutMillis:12000,idleTimeoutMillis:30000});
  this.context=new AsyncLocalStorage();this.configured=new WeakSet();
  this.pool.on("error",()=>console.error("Database pool connection interrupted."));
 }
 async connection(fn){
  const current=this.context.getStore();
  if(current)return fn(current);
  const client=await this.pool.connect();
  try{
   if(!this.configured.has(client)){await client.query("SET search_path TO yukti, pg_catalog");this.configured.add(client)}
   return await fn(client);
  }finally{client.release()}
 }
 prepare(sql){
  const query=pgSQL(sql);
  const execute=args=>this.connection(client=>client.query(query,args));
  return {get:async(...args)=>(await execute(args)).rows[0],all:async(...args)=>(await execute(args)).rows,run:async(...args)=>({changes:(await execute(args)).rowCount})};
 }
 transaction(fn){
  return this.connection(client=>this.context.run(client,async()=>{
   await client.query("BEGIN");
   try{
    await client.query("SELECT pg_advisory_xact_lock(18472951)");
    const result=await fn();await client.query("COMMIT");return result;
   }catch(error){await client.query("ROLLBACK");throw error}
  }));
 }
 close(){return this.pool.end()}
}
export async function openStore({path,connectionString=process.env.DATABASE_URL}={}){
 if(!connectionString)return new SqliteStore(openDatabase(path));
 const db=new PostgresStore(connectionString);
 try{
  await db.prepare("SELECT 1 FROM subjects LIMIT 1").get();
  const seed=openDatabase(":memory:");
  try{
   await db.transaction(async()=>{
    for(const table of ["subjects","questions","companies","sources"]){
     const rows=seed.prepare("SELECT * FROM "+table+" ORDER BY rowid").all();
     if(!rows.length)continue;
     const columns=Object.keys(rows[0]),values=rows.flatMap(row=>columns.map(column=>row[column]));
     const groups=rows.map(()=>"("+columns.map(()=>"?").join(",")+")").join(",");
     await db.prepare("INSERT OR IGNORE INTO "+table+"("+columns.join(",")+") VALUES "+groups).run(...values);
    }
   });
  }finally{seed.close()}
  return db;
 }catch(error){await db.close();throw error}
}
export {SqliteStore,PostgresStore};
