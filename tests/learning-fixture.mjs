// Local-only UI test harness; never imported by the production application.
import {createServer as viteServer} from 'vite';
import react from '@vitejs/plugin-react';
import {openStore} from '../server/store.js';
import {createApi} from '../server/index.js';

const db=await openStore({connectionString:'',path:':memory:'});
const {server:api}=await createApi({db,verifyIdentity:async req=>({uid:req.headers.authorization,email:req.headers.authorization+'@example.test',provider:'password',emailVerified:true})});
await new Promise(resolve=>api.listen(0,'127.0.0.1',resolve));
const apiUrl='http://127.0.0.1:'+api.address().port+'/api';
const branches={'computing':'Computer Science and Engineering (CSE)','mechanical':'Mechanical Engineering','civil':'Civil Engineering','electronics':'Electronics and Communication Engineering (ECE)'};
function request(id,path,method='GET',body){return fetch(apiUrl+path,{method,headers:{authorization:id,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined}).then(r=>r.json())}
for(const [id,branch] of Object.entries(branches))await request(id,'/auth/profile','POST',{name:'Fixture Student',college:'Fixture College',branch,targetRole:id==='computing'?'Software engineer':'Core engineering role',graduationYear:new Date().getFullYear()+1,duration:6,dailyMinutes:60,planStart:Date.now()});
const vite=await viteServer({configFile:false,envDir:false,server:{host:'127.0.0.1',port:4175,strictPort:true},plugins:[react(),{name:'learning-ui-test',configureServer(server){server.middlewares.use(async(req,res,next)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/__learning_fixture'){res.setHeader('Content-Type','text/html');res.end(await server.transformIndexHtml(url.pathname,'<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"/></head><body><div id="root"></div><script type="module" src="/tests/learning-fixture.jsx"></script></body></html>'));return}
 const id=url.searchParams.get('branch')||'computing';if(!(id in branches))return next();
 if(url.pathname==='/__learning_data'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify({session:await request(id,'/me'),catalog:await request(id,'/workspace/catalog')}));return}
 if(url.pathname==='/__learning_reading'&&req.method==='POST'){let body='';for await(const chunk of req)body+=chunk;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(await request(id,'/me/reading','POST',JSON.parse(body))));return}
 if(url.pathname==='/__learning_attempt'&&req.method==='POST'){let body='';for await(const chunk of req)body+=chunk;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(await request(id,'/attempts','POST',JSON.parse(body))));return}
 if(url.pathname==='/__learning_plan'&&req.method==='POST'){let body='';for await(const chunk of req)body+=chunk;res.setHeader('Content-Type','application/json');res.end(JSON.stringify(await request(id,'/me/state','PATCH',JSON.parse(body))));return}
 next();
 })}}]});
await vite.listen();console.log('Learning fixture ready at http://127.0.0.1:4175/__learning_fixture');
async function close(){await vite.close();await new Promise(resolve=>api.close(resolve));await db.close();process.exit(0)}
process.on('SIGINT',close);process.on('SIGTERM',close);
