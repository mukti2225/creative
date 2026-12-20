// Run only against a disposable local database with signup enabled.
// The test creates two accounts and a workspace; never target production.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
const base=process.env.TEST_BASE_URL||"http://127.0.0.1:3137";
if(!["localhost","127.0.0.1"].includes(new URL(base).hostname))throw Error("Use a disposable localhost server only.");
const request=async(path,method="GET",body,cookie="")=>{
 const headers={origin:base};if(body!==undefined)headers["content-type"]="application/json";if(cookie)headers.cookie=cookie;
 return fetch(base+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),redirect:"manual"});
};
let r=await request("/api/workspace");assert.equal(r.status,401);console.log("PASS unauthorized access rejected");
const password="Integration-Test-Password-123456";
const emails=[randomUUID()+"@example.test",randomUUID()+"@example.test"];
const signup=async(email)=>{const r=await request("/api/auth/sign-up/email","POST",{email,name:"Test User",password});if(!r.ok)throw Error("Signup "+r.status+" "+await r.text());const cookie=r.headers.getSetCookie().map(x=>x.split(";")[0]).join("; ");assert.ok(cookie);return cookie};
const a=await signup(emails[0]),b=await signup(emails[1]);console.log("PASS email registration and session");
r=await request("/api/workspace","GET",undefined,a);assert.equal(r.status,200);let j=await r.json();assert.equal(j.version,0);
j.data.brands.push({id:"brand1",name:"Test brand",color:"#6756e8"});
r=await request("/api/workspace","PUT",j,a);assert.equal(r.status,200,await r.clone().text());assert.equal((await r.json()).version,1);console.log("PASS create brand and save workspace");
r=await request("/api/workspace","GET",undefined,a);const saved=await r.json();assert.equal(saved.data.brands[0].name,"Test brand");
r=await request("/api/workspace","PUT",j,a);assert.equal(r.status,409);console.log("PASS stale revision rejected");
r=await request("/api/workspace","GET",undefined,b);assert.equal((await r.json()).data.brands.length,0);console.log("PASS account data isolated");
r=await request("/","GET",undefined,a);assert.equal(r.status,200);console.log("PASS protected workspace renders");
r=await request("/demo");assert.equal(r.status,200);console.log("PASS demo renders");
r=await request("/api/auth/sign-in/email","POST",{email:emails[0],password});assert.equal(r.status,200);console.log("PASS sign-in");
