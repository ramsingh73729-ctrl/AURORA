import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

test('offline shell is cached while API requests are never intercepted',async()=>{
 const listeners:Record<string,(event:any)=>void>={};const stored=new Map<string,Response>();const requested:string[]=[];
 const cache={put:async(key:string|Request,response:Response)=>{stored.set(typeof key==='string'?key:new URL(key.url).pathname,response)},addAll:async(urls:string[])=>{for(const url of urls){requested.push(url);stored.set(url,new Response('asset'))}}};
 const caches={open:async()=>cache,keys:async()=>[],delete:async()=>true,match:async(key:Request)=>stored.get(new URL(key.url).pathname)};
 let online=true;
 const fetcher=async()=>{if(!online)throw Error('offline');return new Response('<script src="/_next/static/chunks/app.js"></script>',{status:200})};
 const self={location:{origin:'https://aurora.example'},clients:{claim:async()=>{}},addEventListener:(name:string,fn:(e:any)=>void)=>{listeners[name]=fn}};
 vm.runInNewContext(readFileSync('public/sw.js','utf8'),{self,caches,fetch:fetcher,URL,Response,Promise,Set,Error});
 let pending:Promise<unknown>|undefined;listeners.install({waitUntil:(p:Promise<unknown>)=>{pending=p}});await pending;
 assert.ok(stored.has('/'));assert.ok(requested.includes('/_next/static/chunks/app.js'));
 let intercepted=false;listeners.fetch({request:new Request('https://aurora.example/api/tracks'),respondWith:()=>{intercepted=true}});assert.equal(intercepted,false);
 online=false;let result:Promise<Response>|undefined;const req={method:'GET',url:'https://aurora.example/',mode:'navigate'};listeners.fetch({request:req,respondWith:(p:Promise<Response>)=>{result=p}});assert.ok(result);assert.equal((await result).status,200);
});
