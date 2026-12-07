import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
process.env.DATABASE_URL='postgresql://tern_test:local-test-only@127.0.0.1:55439/tern_test';process.env.DATABASE_URL_UNPOOLED=process.env.DATABASE_URL;
const {prisma}=await import('../src/lib/prisma');
const base='http://localhost:3000';
async function request(path:string,method='GET',body?:unknown,cookie?:string,origin=base){return fetch(base+path+'/',{method,headers:{'Content-Type':'application/json',Origin:origin,...(cookie?{Cookie:cookie}:{})},body:body===undefined?undefined:JSON.stringify(body)});}
test('HTTP authorization, origin, login, expiry, logout, invalid JSON, query limits and disabled AI',async()=>{
 assert.equal((await request('/api/submissions')).status,401);
 assert.equal((await request('/api/questions','POST',{})).status,401);
 assert.equal((await request('/api/questions/unknown','PATCH',{})).status,401);
 assert.equal((await request('/api/submissions/process-next','POST',{})).status,401);
 assert.equal((await request('/api/admin/login','POST',{name:'editor',password:'wrong'})).status,401);
 assert.equal((await request('/api/admin/login','POST',{name:'editor',password:'local-test-password'},undefined,'https://evil.test')).status,403);
 const login=await request('/api/admin/login','POST',{name:'editor',password:'local-test-password',returnTo:'https://evil.test'});assert.equal(login.status,200);assert.equal((await login.json()).data.returnTo,'/admin');
 const cookie=login.headers.get('set-cookie')!.split(';')[0];assert.ok(login.headers.get('set-cookie')!.includes('HttpOnly'));
 assert.equal((await request('/api/submissions','GET',undefined,cookie)).status,200);
 assert.equal((await request('/api/submissions/process-next','POST',{},cookie)).status,503);
 const badJson=await fetch(base+'/api/questions/submit/',{method:'POST',headers:{Origin:base,'Content-Type':'application/json','Idempotency-Key':randomUUID()},body:'{broken'});assert.equal(badJson.status,400);
 assert.equal((await fetch(base+'/api/questions/?take=NaN')).status,400);
 assert.equal((await request('/api/admin/logout','POST',{},cookie)).status,200);assert.equal((await request('/api/submissions','GET',undefined,cookie)).status,401);
 const again=await request('/api/admin/login','POST',{name:'editor',password:'local-test-password'});const expired=again.headers.get('set-cookie')!.split(';')[0];
 await prisma.adminSession.updateMany({data:{expiresAt:new Date(0)}});assert.equal((await request('/api/submissions','GET',undefined,expired)).status,401);
});
test.after(async()=>prisma.$disconnect());
