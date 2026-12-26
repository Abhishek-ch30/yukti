import {parse} from "acorn";

const controlBodies={IfStatement:new Set(["consequent","alternate"]),ForStatement:new Set(["body"]),ForInStatement:new Set(["body"]),ForOfStatement:new Set(["body"]),WhileStatement:new Set(["body"]),DoWhileStatement:new Set(["body"])};
function visit(node,callback,parent=null,key=null){
 if(!node||typeof node.type!=="string")return;
 callback(node,parent,key);
 for(const [name,value] of Object.entries(node)){
  if(Array.isArray(value))for(const child of value)visit(child,callback,node,name);
  else if(value&&typeof value==="object"&&typeof value.type==="string")visit(value,callback,node,name);
 }
}
function bindings(node,names){
 if(!node)return;
 if(node.type==="Identifier")names.add(node.name);
 else if(node.type==="ObjectPattern")for(const p of node.properties)bindings(p.type==="RestElement"?p.argument:p.value,names);
 else if(node.type==="ArrayPattern")for(const item of node.elements)bindings(item,names);
 else if(node.type==="RestElement")bindings(node.argument,names);
 else if(node.type==="AssignmentPattern")bindings(node.left,names);
}

// Insert probes at statement boundaries without changing line breaks. Each probe
// uses safe lexical reads and records the actual source line before execution.
export function instrument(code){
 const ast=parse(code,{ecmaVersion:"latest",allowReturnOutsideFunction:true,locations:true,sourceType:"script"});
 const names=new Set(["input"]),identifiers=new Set();
 visit(ast,node=>{
  if(node.type==="Identifier")identifiers.add(node.name);
  if(node.type==="VariableDeclarator")bindings(node.id,names);
  if(["FunctionDeclaration","FunctionExpression","ArrowFunctionExpression"].includes(node.type))for(const p of node.params)bindings(p,names);
  if(node.type==="CatchClause")bindings(node.param,names);
 });
 let hook="__yuktiLine";while(identifiers.has(hook))hook+="_";
 const reads=[...names].slice(0,40).map(n=>"["+JSON.stringify(n)+",()=>"+n+"]").join(",");
 const changes=[];
 const probe=node=>hook+"("+node.loc.start.line+",["+reads+"]);";
 visit(ast,(node,parent,key)=>{
  if(!parent||node.directive||node.type==="EmptyStatement")return;
  const listStatement=(parent.type==="Program"||parent.type==="BlockStatement")&&key==="body"||parent.type==="SwitchCase"&&key==="consequent";
  if(listStatement){changes.push({position:node.start,text:probe(node),order:2});return}
  if(controlBodies[parent.type]?.has(key)&&node.type!=="BlockStatement"){
   changes.push({position:node.start,text:"{"+probe(node),order:2});changes.push({position:node.end,text:"}",order:1});
  }
 });
 changes.sort((a,b)=>b.position-a.position||b.order-a.order);
 let source=code;
 for(const change of changes)source=source.slice(0,change.position)+change.text+source.slice(change.position);
 return {source,hook};
}
