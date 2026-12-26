import {openStore} from "../server/store.js";
import {loadEnv} from "vite";
const uid=process.argv[2];
if(!uid){console.error("Usage: npm run admin -- <Supabase user UUID>");process.exit(1)}
const db=await openStore({connectionString:loadEnv("development",process.cwd(),"").DATABASE_URL});
try{
 const result=await db.prepare("UPDATE users SET role='admin' WHERE id=?").run(uid);
 if(!result.changes){console.error("No matching completed profile.");process.exitCode=1}else console.log("Moderator access granted.")
}finally{await db.close()}
