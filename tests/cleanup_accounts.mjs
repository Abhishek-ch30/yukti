import {openStore} from "../server/store.js";
const db=await openStore();
try{
 for(const id of process.argv.slice(2))await db.prepare("DELETE FROM users WHERE id=?").run(id);
}finally{await db.close()}
