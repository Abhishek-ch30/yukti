import {binary,schedule,parseList} from './learning.js';
import {dsaTraces} from './dsa-traces.js';

const frame=(title,description,items,detail='')=>({title,description,items,detail});
const item=(label,value,state='')=>({label,value:String(value),state});

export function buildTrace(kind,options={}){
 if(dsaTraces[kind])return dsaTraces[kind](options);
 switch(kind){
 case 'capacity':{
  const demand=options.number??840,safe=168,required=Math.ceil(demand/safe),provisioned=required+1;
  return [frame('Peak workload',`The incoming workload is ${demand} requests/s.`,[item('Incoming',demand,'active')]),frame('Apply headroom','Each server supports 240 requests/s. Use 70% or 168 requests/s as the safe budget.',[item('Measured capacity',240),item('Safe capacity',safe,'active')]),frame('Calculate server count',`${demand} ÷ ${safe} rounded up is ${required}. Add one spare instance for a single failure.`,[item('Required',required),item('Provisioned',provisioned,'active')]),frame('Test a failed server',`${provisioned-1} remaining servers provide ${(provisioned-1)*safe} requests/s of safe capacity.`,[item('Remaining capacity',(provisioned-1)*safe,'done'),item('Peak demand',demand)],'Provision '+provisioned+' servers')];
 }
 case 'cache-hit':{
  const hit=options.number??90,total=2000,hits=total*hit/100,misses=total-hits;
  return [frame('Requests arrive',`The service receives ${total} reads/s.`,[item('Incoming',total,'active')]),frame('Check the cache',`${hit}% of reads hit: ${hits} reads/s return from the cache.`,[item('Cache hits',hits,'done'),item('Cache misses',misses,'active')]),frame('Fetch missing records',`The remaining ${misses} reads/s go to the database.`,[item('Database reads',misses,'active'),item('Cached reads',hits,'done')],misses+' origin reads/s')];
 }
 case 'token-bucket':{
  const demand=options.number??12,accepted=Math.min(10,demand),rejected=demand-accepted;
  return [frame('Fill the bucket','The bucket begins with 10 tokens and refills 2 each second.',[item('Tokens',10,'active'),item('Burst requests',demand)]),frame('Consume tokens',`${accepted} requests are immediately accepted and ${rejected} are limited.`,[item('Accepted',accepted,'done'),item('Limited',rejected,'excluded'),item('Tokens remaining',10-accepted)]),frame('One second passes','Refill adds up to two tokens, capped at bucket capacity.',[item('Available tokens',Math.min(10,12-accepted),'done'),item('Last burst limited',rejected)],'Refill rate: 2/s')];
 }
 case 'quorum':{
  const failed=options.number??2,available=5-failed,hasQuorum=available>=3;
  return [frame('Five voting replicas','A majority of five nodes is three.',Array.from({length:5},(_,i)=>item('Replica '+(i+1),'Ready','done'))),frame('Network or server failure',`${failed} replicas become unavailable to the remaining group.`,Array.from({length:5},(_,i)=>item('Replica '+(i+1),i<available?'Reachable':'Unavailable',i<available?'done':'excluded'))),frame('Evaluate quorum',hasQuorum?`${available} reachable voters can form a majority; protocol rules can permit progress.`:`${available} reachable voters cannot form a majority, so new decisions must wait.`,[item('Reachable',available,hasQuorum?'done':'excluded'),item('Required',3,'active')],hasQuorum?'Majority available':'No majority')];
 }

 case 'worked-trace':{
  const example=options.example;if(!example?.steps?.length)throw Error('This walkthrough is unavailable.');
  return [frame('Starting situation',example.prompt,[item('Input','Given situation','active')]),...example.steps.map(([title,text],index)=>frame(title,text,example.steps.slice(0,index+1).map(([label,value],i)=>item(label,value,i===index?'active':'done')))),frame('Conclusion',example.conclusion,[item('Outcome','Worked example complete','done')])];}
 case 'growth':{
  const n=options.number??8;
  return [frame('Choose an input size',`There are ${n} values. We count one visit per value and one comparison per ordered pair.`,[item('Input size',n,'active')]),frame('Linear scan',`One pass performs ${n} visits. Doubling input doubles this count.`,[item('n',n,'active')]),frame('Nested comparisons',`Each of ${n} items is compared with ${n} items, so n²=${n*n}.`,[item('Linear visits',n),item('Pair comparisons',n*n,'active')]),frame('Compare growth',`At double the input, linear visits become ${2*n} and quadratic comparisons become ${4*n*n}.`,[item('2n',2*n),item('(2n)²',4*n*n,'active')])];}
 case 'scan':{
  const values=parseList(options.raw??'8,3,11,6');let best=values[0];
  return values.map((v,i)=>{const previous=best;best=Math.max(best,v);return frame(i?'Compare index '+i:'Initialize candidate',i?`${v} ${v>previous?'exceeds':'does not exceed'} ${previous}. Best is ${best}.`:`Start with the actual first value ${v}; do not assume zero.`,values.map((x,j)=>item('Index '+j,x,j===i?'active':j<i?'done':'')),`Running maximum = ${best}`)});}
 case 'binary':{
  const a=parseList(options.raw??'2,5,8,12,16,23,38',{sorted:true}),target=Number(options.target??16);
  if(!/^-?\d+$/.test(String(options.target??16)))throw Error("Enter a whole-number target.");
  return binary(a,target).map((f,i)=>frame(f.result!==undefined?'Search result':`Compare midpoint ${f.mid}`,f.message,a.map((x,j)=>item('Index '+j,x,f.found.includes(j)?'done':f.active.includes(j)?'active':j<f.low||j>f.high?'excluded':'')),`low=${f.low}, high=${f.high}${f.mid===undefined?'':', mid='+f.mid}`));}
 case 'schedule':{
  const a=parseList(options.raw??'5,2,1',{positive:true});
  return schedule(a,options.mode||'fcfs').map((f,i)=>frame(f.result?'Schedule complete':`Dispatch process ${i+1}`,f.message,f.timeline.map(t=>item('P'+(t.i+1),t.start+'–'+t.end,'done')),f.result?`Waiting times in input order: ${f.result.join(', ')}`:`Waiting now: ${f.waits.join(', ')}`));}
 case 'recursion':{
  const n=options.number??3,frames=[],stack=[];let result=1;
  for(let i=n;i>=0;i--){stack.push(i);frames.push(frame('Call factorial('+i+')',i===0?'The base case returns 1.':`The current call waits for factorial(${i-1}) before multiplying.`,stack.map(x=>item('Frame','factorial('+x+')',x===i?'active':''))))}
  for(let i=0;i<=n;i++){stack.pop();if(i>0)result*=i;frames.push(frame('Return '+result,`factorial(${i}) has finished. Its frame is removed${stack.length?' and its caller resumes.':'.'}`,stack.map(x=>item('Pending','factorial('+x+')','active')),`Returned value = ${result}`))}return frames;}
 case 'join':{
  const students=[['Asha',1],['Ravi',2],['Mira',3]],enrollments=[[1,'DBMS'],[1,'OS'],[2,'DSA']],left=options.mode!=='inner';let rows=[];
  return students.map(([name,id])=>{const matches=enrollments.filter(([sid])=>sid===id);if(matches.length)rows=rows.concat(matches.map(([,course])=>item(name,course,'done')));else if(left)rows.push(item(name,'NULL','active'));return frame('Match '+name,matches.length?`${matches.length} enrollment row(s) satisfy the predicate; output one row per matching pair.`:left?'No enrollment matches. LEFT JOIN keeps Mira with a NULL course.':'No enrollment matches. INNER JOIN omits Mira.',[...rows],`${left?'LEFT':'INNER'} JOIN: ${rows.length} output rows so far`)});}
 case 'race':{
  const locked=options.mode==='locked';let count=0,a,b;const frames=[];
  a=count;frames.push(frame('A reads',`A stores ${a} locally.`,[item('Shared count',count),item('A local',a,'active')]));
  if(locked){count=a+1;frames.push(frame('A writes and releases lock','B must wait until A releases the lock.',[item('Shared count',count,'done')]));b=count;frames.push(frame('B reads','B now reads the updated shared value.',[item('Shared count',count),item('B local',b,'active')]));}else{b=count;frames.push(frame('B reads','Both threads now hold the same old value.',[item('A local',a),item('B local',b,'active'),item('Shared count',count)]));count=a+1;frames.push(frame('A writes','A stores its old value plus one.',[item('Shared count',count,'done'),item('B local',b)]));}
  count=b+1;frames.push(frame('B writes',locked?'Both updates have been applied.':'B overwrites the count with its stale local result. One increment is lost.',[item('Final count',count,'done')]));return frames;}
 case 'account':{
  const amount=options.number??200,balance=140,accepted=amount<=balance;
  return [frame('Initialize','Account state begins at 100.',[item('Balance',100,'active')]),frame('Deposit 40','The deposit is valid; the operation updates the balance.',[item('Balance',balance,'done')]),frame('Request withdrawal',`Check whether ${amount} is available.`,[item('Balance',balance),item('Requested',amount,'active')]),frame(accepted?'Withdrawal accepted':'Withdrawal rejected',accepted?'The invariant is maintained after subtracting the amount.':'The operation rejects the request and state remains unchanged.',[item('Balance',accepted?balance-amount:balance,'done')])];}
 case 'transaction':{
  const rollback=options.mode==='rollback';return [frame('Begin transaction','A=100, B=50. The transfer is 30.',[item('A',100),item('B',50)]),frame('Debit A','Tentative state; the database transaction has not committed.',[item('A',70,'active'),item('B',50)]),frame('Credit B','Both changes are tentative.',[item('A',70),item('B',80,'active')]),frame(rollback?'Rollback':'Commit',rollback?'Discard both tentative changes.':'Make both changes part of the committed state.',[item('A',rollback?100:70,'done'),item('B',rollback?50:80,'done')])];}
 case 'balance':{
  const counts={A:0,B:0,C:0},active=['A','B','C'];let next=0;const frames=[];
  for(let i=1;i<=6;i++){if(i===4&&options.mode==='failure'){active.splice(1,1);next=0;}const target=active[next++%active.length];counts[target]++;frames.push(frame('Request '+i,`${i===4&&options.mode==='failure'?'B is now unhealthy. ':''}Round robin selects ${target} from ${active.join(', ')}.`,Object.entries(counts).map(([k,v])=>item('Server '+k,v,!active.includes(k)?'excluded':k===target?'active':''))))}return frames;}
 case 'split':{
  const n=options.number??1000,train=Math.floor(n*.6),validation=Math.floor(n*.2),test=n-train-validation;
  return [frame('Separate observations','Split before fitting preprocessing or model parameters.',[item('Training',train,'active'),item('Validation',validation),item('Test',test)]),frame('Fit','Use only training observations for learned parameters and preprocessing.',[item('Training',train,'active'),item('Validation',validation,'excluded'),item('Test',test,'excluded')]),frame('Tune','Compare model choices on validation data; test remains held out.',[item('Training',train,'done'),item('Validation',validation,'active'),item('Test',test,'excluded')]),frame('Evaluate once','Estimate generalization on the held-out test.',[item('Training',train,'done'),item('Validation',validation,'done'),item('Test',test,'active')])];}
 case 'tcp':{
  const x=options.number??100,y=500;return [frame('SYN','The client announces its initial sequence number.',[item('Client sequence',x,'active'),item('Server','Listening')]),frame('SYN + ACK',`The server acknowledges ${x+1} and announces ${y}. SYN consumes a sequence number.`,[item('Client ACK',x+1),item('Server sequence',y,'active')]),frame('ACK',`The client acknowledges ${y+1}. Both peers have established the ordinary connection state.`,[item('Client sequence',x+1),item('Server ACK',y+1,'done')])];}
 case 'deadlock':return [frame('Acquire L1','Thread A owns L1.',[item('L1','A','active'),item('L2','Free')]),frame('Acquire L2','Thread B owns L2.',[item('L1','A'),item('L2','B','active')]),frame('A waits','A requests L2 held by B.',[item('A','Waiting for B','active'),item('B','Owns L2')]),frame('B waits','B requests L1 held by A. A→B→A is a directed cycle.',[item('A','Waiting for B','excluded'),item('B','Waiting for A','excluded')])];
 case 'normalize':return [frame('Repeated facts','Two enrollment rows store the same student name.',[item('1 / OS','Asha'),item('1 / DBMS','Asha'),item('2 / OS','Ravi')]),frame('Find dependency','student_id determines name independently of the course. Identify duplicated facts.',[item('student_id 1','Asha','active'),item('student_id 2','Ravi')]),frame('Decompose','Students stores names once. Enrollments keeps student and course IDs.',[item('Students','1 Asha / 2 Ravi','done'),item('Enrollments','1 OS / 1 DBMS / 2 OS','done')])];
 case 'layers':return [frame('Application','The browser creates an HTTP request.',[item('HTTP','Request','active')]),frame('Transport','TCP adds connection and sequence information around the request.',[item('TCP','Header','active'),item('HTTP','Request')]),frame('Network','IP addresses identify the packet source and destination.',[item('IP','Header','active'),item('TCP','Header'),item('HTTP','Request')]),frame('Link','A local frame carries the packet to the next hop.',[item('Link','Frame header','active'),item('IP','Header'),item('TCP','Header'),item('HTTP','Data')]),frame('Receive','At the destination, the relevant protocol headers are processed and data moves upward.',[item('Application','Request delivered','done')])];
 case 'dns':return [frame('Client asks resolver','The application requests a DNS record; the resolver checks its cache.',[item('Client','Query','active'),item('Resolver','Cache miss')]),frame('Referral from root','The resolver receives information about the next delegation.',[item('Resolver','Query'),item('Root','Referral','active')]),frame('Follow delegation','Contact delegated authoritative servers, following referrals as required.',[item('Resolver','Query'),item('Authority','Authoritative record','active')]),frame('Return and cache','The resolver returns the record and retains it under its TTL policy.',[item('Resolver','Cached answer','done'),item('Client','Receives record','done')])];
 default:throw Error('Unsupported guided trace');
 }
}
