'use strict';
import {generatePlan,learningEvidence} from './personal-plan.js';
import {topicIndex} from './topic-index.js';
import {engineeringModules} from './branches.js';
  const DAY = 86400000;
  const curriculum = [
    {id:'foundation', name:'Programming foundations', topics:['Language basics','Functions and recursion','Complexity','Git and debugging'], subject:'development', minutes:120},
    {id:'arrays', name:'Arrays and strings', topics:['Arrays','Strings','Hashing','Two pointers','Sliding windows'], subject:'dsa', minutes:240},
    {id:'search', name:'Searching and sorting', topics:['Binary search','Merge sort','Quick sort','Sorting patterns'], subject:'dsa', minutes:180},
    {id:'linear', name:'Linear data structures', topics:['Linked lists','Stacks','Queues','Monotonic stacks'], subject:'dsa', minutes:180},
    {id:'trees', name:'Trees and heaps', topics:['BST','Traversals','Heaps','Tries'], subject:'dsa', minutes:240},
    {id:'graphs', name:'Graphs', topics:['BFS and DFS','Shortest paths','Topological sorting','Union find'], subject:'dsa', minutes:240},
    {id:'advanced', name:'Advanced problem solving', topics:['Backtracking','Greedy','Dynamic programming','Bit manipulation'], subject:'dsa', minutes:300},
    {id:'oop', name:'Object-oriented programming', topics:['Classes and objects','Encapsulation','Inheritance','Polymorphism','SOLID'], subject:'oop', minutes:180},
    {id:'os', name:'Operating systems', topics:['Processes and threads','Scheduling','Synchronization','Deadlocks','Paging'], subject:'os', minutes:240},
    {id:'dbms', name:'Database systems', topics:['SQL','Normalization','Indexes','Transactions','Isolation'], subject:'dbms', minutes:240},
    {id:'network', name:'Computer networks', topics:['OSI and TCP/IP','DNS','HTTP and TLS','Routing','TCP'], subject:'network', minutes:180},
    {id:'build', name:'Software development', topics:['HTTP APIs','Testing','Authentication','Deployment','Portfolio project'], subject:'development', minutes:360},
    {id:'lld', name:'Low-level design', topics:['Design patterns','SOLID','Object modeling','API design'], subject:'design', minutes:180},
    {id:'hld', name:'System design', topics:['Caching','Load balancing','Queues','Replication','Consistency','Observability'], subject:'design', minutes:300},
    {id:'aptitude', name:'Aptitude and reasoning', topics:['Percentages','Probability','Quantitative reasoning','Logic','Verbal ability'], subject:'aptitude', minutes:180},
    {id:'career', name:'Placement readiness', topics:['Resume','Project discussion','STAR stories','Timed mock assessments','Company research'], subject:'interview', minutes:240}
  ];
  curriculum.push(...engineeringModules.map(id=>({id,name:({"ai-data":"AI and data science",electronics:"Electronics and communication",electrical:"Electrical engineering",mechanical:"Mechanical engineering",civil:"Civil engineering",chemical:"Chemical engineering",aerospace:"Aerospace and vehicle engineering",robotics:"Robotics and mechatronics",biomedical:"Biomedical and biotechnology",materials:"Materials and metallurgy",environmental:"Environmental and agricultural engineering",industrial:"Industrial engineering",energy:"Energy and process engineering",textile:"Textile engineering"})[id],subject:id,topics:topicIndex.filter(t=>t.module===id).map(t=>t.title),minutes:180})));
  function parseList(raw, {positive=false, sorted=false}={}) {
    const tokens = String(raw).split(',').map(x=>x.trim());
    if (!tokens.length || tokens.length>16 || tokens.some(x=>!/^[-+]?\d+$/.test(x))) throw Error('Enter 1–16 comma-separated whole numbers.');
    const a=tokens.map(Number);
    if(a.some(n=>!Number.isSafeInteger(n)||Math.abs(n)>9999||(positive&&n<=0))) throw Error(positive?'Burst times must be positive integers up to 9999.':'Values must be integers between −9999 and 9999.');
    if(sorted&&a.some((v,i)=>i>0&&v<a[i-1])) throw Error('Binary search needs a sorted array. Sort the input first.');
    return a;
  }
  function binary(array,target) {
    if(!Number.isSafeInteger(target)) throw Error('Enter a whole-number target.');
    const a=[...array]; let low=0, high=a.length-1; const frames=[];
    while(low<=high){
      const mid=Math.floor((low+high)/2), v=a[mid];
      frames.push({values:a,active:[mid],low,high,mid,found:[],line:4,message:`Check index ${mid}: ${v}. ${v===target?'Target matched.':v<target?'Search the right half.':'Search the left half.'}`});
      if(v===target){frames.push({...frames.at(-1),found:[mid],line:5,message:`Target ${target} found at index ${mid}.`,result:mid});return frames;}
      if(v<target) low=mid+1; else high=mid-1;
    }
    frames.push({values:a,active:[],low,high,found:[],line:8,message:`Target ${target} does not occur in the array.`,result:-1});
    return frames;
  }
  function bubble(array){
    const a=[...array], frames=[{values:[...a],active:[],found:[],message:'Start with the input array.',line:1}];
    for(let i=0;i<a.length-1;i++){
      let changed=false;
      for(let j=0;j<a.length-i-1;j++){
        frames.push({values:[...a],active:[j,j+1],found:[],message:`Compare ${a[j]} and ${a[j+1]}.`,line:3});
        if(a[j]>a[j+1]){
          [a[j],a[j+1]]=[a[j+1],a[j]];changed=true;
          frames.push({values:[...a],active:[j,j+1],found:[],message:'Swap the adjacent pair.',line:4});
        }
      }
      if(!changed)break;
    }
    frames.push({values:[...a],active:[],found:a.map((_,i)=>i),message:'Sorted in ascending order.',line:6,result:[...a]});
    return frames;
  }
  function schedule(bursts,algorithm='fcfs'){
    let clock=0;const frames=[], order=bursts.map((duration,i)=>({duration,i}));
    if(algorithm==='sjf')order.sort((a,b)=>a.duration-b.duration||a.i-b.i);
    const timeline=[], waits=Array(bursts.length).fill(0);
    for(const p of order){const start=clock; clock+=p.duration; waits[p.i]=start; timeline.push({...p,start,end:clock});
      frames.push({values:bursts,active:[p.i],found:timeline.map(t=>t.i),timeline:[...timeline],waits:[...waits],message:`P${p.i+1} runs from ${start} to ${clock}. Waiting time: ${start}.`,line:2});
    }
    frames.push({...frames.at(-1),active:[],message:`Complete. Average waiting time: ${(waits.reduce((a,b)=>a+b,0)/waits.length).toFixed(2)}.`,result:waits});
    return frames;
  }
  function dayKey(t=Date.now()){const d=new Date(t);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
  function addDays(t,days){const d=new Date(t);d.setDate(d.getDate()+days);return +d}
  function recordAttempt(state,subject,question,correct,now=Date.now()){
    state.attempts.push({id:subject,question,correct,date:now});
    let review=state.revision.find(r=>r.id===subject);
    if(!correct){
      if(!review){review={id:subject,round:0,due:now,mistakes:0};state.revision.push(review)}
      review.round=0;review.due=now;review.mistakes=(review.mistakes||0)+1;
      return 'Review added for today.';
    }
    const distinct=new Set(state.attempts.filter(a=>a.id===subject&&a.correct).map(a=>a.question));
    if(distinct.size>=2&&!state.doneLessons.includes(subject))state.doneLessons.push(subject);
    if(!review){state.revision.push({id:subject,round:1,due:addDays(now,1),mistakes:0});return 'Next review in one day.'}
    if(review.due>now)return 'Your next scheduled review stays in place.';
    review.round=Math.min((review.round||0)+1,5);
    const interval=[0,1,3,7,14,30][review.round];
    review.due=addDays(now,interval);
    return `Next review in ${interval} day${interval===1?'':'s'}.`;
  }
  function subjectScore(state,id){
    const attempts=state.attempts.filter(a=>a.id===id).slice(-8);
    return attempts.length?Math.round(100*attempts.filter(a=>a.correct).length/attempts.length):null;
  }
  function makePlan(state,now=Date.now()){return generatePlan(state,curriculum,now,dayKey,addDays);}

export {parseList,binary,bubble,schedule,makePlan,recordAttempt,subjectScore,dayKey,addDays,curriculum,learningEvidence};
