// The legacy learning-progress column already stores JSON. Keep a versioned envelope
// so older array records remain readable and the restricted application role can persist evidence.
export function decodeLearningProgress(raw){
 const value=JSON.parse(raw);
 return Array.isArray(value)?{version:1,modules:value,reading:{},mocks:[],judgeHistory:[]}:{version:1,modules:value.modules||[],reading:value.reading||{},mocks:Array.isArray(value.mocks)?value.mocks:[],judgeHistory:Array.isArray(value.judgeHistory)?value.judgeHistory:[]};
}
async function loadProgress(db,userId){
 const row=await db.prepare('SELECT finished_modules FROM settings WHERE user_id=?').get(userId);
 return decodeLearningProgress(row.finished_modules);
}
async function saveProgress(db,userId,progress){
 await db.prepare('UPDATE settings SET finished_modules=? WHERE user_id=?').run(JSON.stringify(progress),userId);
}
export async function recordReading(db,userId,topicId,requestId,seconds){
 const progress=await loadProgress(db,userId);
 const reading=progress.reading[topicId]||{seconds:0,recent:[],misses:0,latest:0};
 if(reading.recent.includes(requestId))return;
 reading.seconds=Math.min(86400,reading.seconds+seconds);
 // A bounded retry window is sufficient for immediate delivery retries.
 reading.recent=[...reading.recent.slice(-63),requestId];
 progress.reading[topicId]=reading;
 await saveProgress(db,userId,progress);
}
export async function noteEarlyMiss(db,userId,topicId,now){
 const progress=await loadProgress(db,userId),reading=progress.reading[topicId];
 if(!reading||reading.seconds>=60)return;
 reading.misses++;reading.latest=now;
 await saveProgress(db,userId,progress);
}
export function readingInsights(progress){
 return Object.entries(progress.reading).filter(([,value])=>value.misses>0).map(([topic,value])=>({topic,misses:value.misses,latest:value.latest})).sort((a,b)=>b.latest-a.latest);
}
