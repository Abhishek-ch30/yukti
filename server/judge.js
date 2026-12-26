import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {decodeLearningProgress} from './reading.js';

const image='yukti-judge:1';
const runtimes={javascript:{file:'main.js',run:'node /work/main.js'},python:{file:'main.py',run:'python3 -I /work/main.py'},java:{file:'Main.java',compile:'javac -J-Xmx128m /work/Main.java',run:'java -XX:ActiveProcessorCount=1 -Xmx128m -cp /work Main'},cpp:{file:'main.cpp',compile:'g++ -std=c++17 -O2 /work/main.cpp -o /work/program',run:'/work/program'},c:{file:'main.c',compile:'gcc -std=c11 -O2 /work/main.c -o /work/program',run:'/work/program'}};
const labels={javascript:'JavaScript',python:'Python',java:'Java',cpp:'C++',c:'C'};
const makeProblem=(id,title,level,description,format,constraints,cases)=>({id,title,level,description,format,constraints,cases:cases.map(([input,expected],i)=>({input,expected,visible:i===0}))});
const problems=[
 makeProblem('reading-total','Total of sensor readings','Foundation','Given n integer sensor readings, calculate their sum. Negative readings and an empty group are possible.','First line: n. Second line: n space-separated integers. Output one integer.','0 ≤ n ≤ 1000; each reading is between −100000 and 100000.',[['5\n3 -2 5 0 4\n','10'],['0\n','0'],['3\n-3 -4 -5\n','-12'],['4\n100000 100000 -100000 100000\n','200000']]),
 makeProblem('first-threshold','First eligible measurement','Foundation','Find the zero-based index of the first reading at least as large as the threshold, or −1 if none qualifies. The readings are already sorted in ascending order.','First line: n threshold. Second line: n space-separated integers. Output one index.','0 ≤ n ≤ 10000; readings and threshold fit signed 32-bit integers.',[['5 5\n1 3 5 5 9\n','2'],['3 10\n2 4 8\n','-1'],['0 0\n','-1'],['5 -2\n-4 -2 -2 1 6\n','1']]),
 makeProblem('max-window','Peak consecutive workload','Intermediate','Find the greatest sum of exactly k consecutive readings. A workload can be negative due to adjustments.','First line: n k. Second line: n integers. Output the maximum sum.','1 ≤ k ≤ n ≤ 10000; |reading| ≤ 100000.',[['5 3\n3 1 6 2 5\n','13'],['3 2\n-8 -2 -5\n','-7'],['4 1\n2 -9 6 1\n','6'],['4 4\n1 2 -3 4\n','4']]),
 makeProblem('components','Connected lab stations','Intermediate','Given n lab stations and undirected connections between them, output the number of connected components, including isolated stations.','First line: n m. Each of the following m lines: u v (zero-based station indexes). Output one integer.','1 ≤ n ≤ 1000, 0 ≤ m ≤ 5000. Self-loops and repeated edges are permitted.',[['5 2\n0 1\n1 2\n','3'],['4 0\n','4'],['4 4\n0 1\n1 2\n2 3\n0 3\n','1'],['3 3\n0 0\n0 1\n0 1\n','2']])
];
const byId=new Map(problems.map(p=>[p.id,p]));
const starters={javascript:'const fs = require("fs");\nconst tokens = fs.readFileSync(0, "utf8").trim().split(/\\s+/);\n// Parse input and print the answer.\n',python:'import sys\ntokens = sys.stdin.read().split()\n# Parse input and print the answer.\n',java:'import java.util.*;\nclass Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Parse input and print the answer.\n    }\n}\n',cpp:'#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    // Parse input and print the answer.\n}\n',c:'#include <stdio.h>\nint main(void) {\n    /* Parse input and print the answer. */\n    return 0;\n}\n'};
export class JudgeError extends Error{constructor(status,message){super(message);this.status=status}}
function dockerEnvironment(){const allowed=['path','systemroot','windir','temp','tmp','userprofile','home','appdata','localappdata','docker_config','docker_host','docker_context'];return Object.fromEntries(Object.entries(process.env).filter(([key])=>allowed.includes(key.toLowerCase())))}
function dockerProcess(args,{input='',timeout=12000,maxOutput=32768}={}){return new Promise(resolve=>{let stdout='',stderr='',finished=false,reason=null,timer;const child=spawn('docker',args,{stdio:['pipe','pipe','pipe'],windowsHide:true,env:dockerEnvironment()});function finish(result){if(finished)return;finished=true;clearTimeout(timer);resolve(result)}function stop(reasonValue){if(reason)return;reason=reasonValue;child.kill();}function append(channel,chunk){const value=chunk.toString('utf8');if(channel==='out')stdout+=value;else stderr+=value;if(stdout.length+stderr.length>maxOutput)stop('output-limit')}child.stdout.on('data',b=>append('out',b));child.stderr.on('data',b=>append('err',b));child.on('error',()=>finish({code:null,reason:'unavailable',stdout:'',stderr:''}));child.on('close',code=>finish({code,reason,stdout:stdout.slice(0,maxOutput),stderr:stderr.slice(0,maxOutput)}));child.stdin.on('error',()=>{});child.stdin.end(input);timer=setTimeout(()=>stop('timeout'),timeout)})}
export function createDockerRunner({enabled=process.env.YUKTI_JUDGE_ENABLED==='1'}={}){
 let cachedUntil=0,cached=false;
 async function available(){if(!enabled)return false;if(Date.now()<cachedUntil)return cached;const r=await dockerProcess(['image','inspect',image,'--format','{{.Id}}'],{timeout:4000,maxOutput:2048});cached=r.code===0;cachedUntil=Date.now()+5000;return cached}
 async function execute(language,source,input){
  const runtime=runtimes[language];if(!runtime||!await available())throw new JudgeError(503,'The isolated judge service is not running.');
  const name='yukti-run-'+randomUUID();
  const script=`set -eu; IFS= read -r source; IFS= read -r data; printf '%s' "$source" | base64 -d > /work/${runtime.file}; printf '%s' "$data" | base64 -d > /work/input.txt; ${runtime.compile?`${runtime.compile} >&2 || exit 42; `:''}exec ${runtime.run} < /work/input.txt`;
  const payload=Buffer.from(source,'utf8').toString('base64')+'\n'+Buffer.from(input,'utf8').toString('base64')+'\n';
  const args=['run','--rm','--name',name,'--pull=never','--network=none','--read-only','--user','65534:65534','--cap-drop=ALL','--security-opt=no-new-privileges','--pids-limit','64','--memory','512m','--memory-swap','512m','--cpus','1','--ulimit','nofile=128:128','--ulimit','fsize=16777216:16777216','--tmpfs','/work:rw,exec,nosuid,nodev,size=64m,uid=65534,gid=65534','--tmpfs','/tmp:rw,noexec,nosuid,nodev,size=32m,uid=65534,gid=65534','--workdir','/work','--env','HOME=/work','--env','TMPDIR=/tmp','--log-driver','none','-i',image,'sh','-c',script];
  const result=await dockerProcess(args,{input:payload,timeout:12000,maxOutput:32768});
  if(result.reason||result.code===125)await dockerProcess(['rm','-f',name],{timeout:4000,maxOutput:1024});
  if(result.reason==='unavailable'||result.code===125)throw new JudgeError(503,'The isolated judge service could not start.');
  if(result.reason==='timeout')return {status:'Time limit exceeded'};
  if(result.reason==='output-limit')return {status:'Output limit exceeded'};
  if(result.code===42)return {status:'Compilation error',diagnostic:result.stderr.slice(0,1200)};
  if(result.code!==0)return {status:'Runtime error',diagnostic:result.stderr.slice(0,1200)};
  return {status:'Executed',output:result.stdout};
 }
 return {available,execute};
}
const normalize=value=>String(value).trim().split(/\s+/).filter(Boolean).join(' ');
export function judgeProblemList(){return problems.map(p=>({...p,cases:p.cases.filter(c=>c.visible),testCount:p.cases.length}))}
export async function judgeDashboard(db,userId,runner){const row=await db.prepare('SELECT finished_modules FROM settings WHERE user_id=?').get(userId),progress=decodeLearningProgress(row.finished_modules);return {available:await runner.available(),problems:judgeProblemList(),languages:Object.keys(labels).map(id=>({id,label:labels[id],starter:starters[id]})),history:progress.judgeHistory}}
let running=0;const runningUsers=new Set();
export async function submitCode(db,userId,body,runner){
 const problem=byId.get(body.problemId),language=body.language,source=body.source,mode=body.mode;
 if(!problem||!runtimes[language]||!['sample','submit'].includes(mode)||typeof source!=='string'||!source.trim()||Buffer.byteLength(source,'utf8')>16000)throw new JudgeError(400,'Choose a valid problem, language and code up to 16 KB.');
 if(running>=2||runningUsers.has(userId))throw new JudgeError(429,'The judge is busy. Try again shortly.');
 running++;runningUsers.add(userId);
 try{if(!await runner.available())throw new JudgeError(503,'The isolated execution service is currently unavailable.');
  const cases=problem.cases.filter(c=>mode==='submit'||c.visible),results=[];
  for(const [i,c] of cases.entries()){const execution=await runner.execute(language,source,c.input);const status=execution.status==='Executed'?(normalize(execution.output)===normalize(c.expected)?'Accepted':'Wrong answer'):execution.status;const row={case:i+1,visible:c.visible,status};if(c.visible){row.input=c.input;row.expected=c.expected;row.output=execution.output?.slice(0,4000)||'';row.diagnostic=execution.diagnostic||''}results.push(row);if(status==='Compilation error')break}
  const passed=results.filter(r=>r.status==='Accepted').length,result={id:randomUUID(),problemId:problem.id,title:problem.title,language,passed,total:cases.length,status:passed===cases.length?'Accepted':results.find(r=>r.status!=='Accepted')?.status||'Wrong answer',createdAt:Date.now(),results};
  if(mode==='submit')await db.transaction(async()=>{const row=await db.prepare('SELECT finished_modules FROM settings WHERE user_id=?').get(userId),progress=decodeLearningProgress(row.finished_modules);progress.judgeHistory=[{id:result.id,problemId:result.problemId,title:result.title,language:result.language,status:result.status,passed,total:result.total,createdAt:result.createdAt},...progress.judgeHistory].slice(0,30);await db.prepare('UPDATE settings SET finished_modules=? WHERE user_id=?').run(JSON.stringify(progress),userId)});
  return result;
 }finally{running--;runningUsers.delete(userId)}
}
