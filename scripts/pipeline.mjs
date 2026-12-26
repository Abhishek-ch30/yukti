import {openStore} from "../server/store.js";
import {loadEnv} from "vite";
import {runPipeline} from "../server/pipeline.js";
const db=await openStore({connectionString:loadEnv("development",process.cwd(),"").DATABASE_URL});
try{await runPipeline(db);console.log("Content update finished.")}catch{console.error("Content update failed.");process.exitCode=1}finally{await db.close()}
