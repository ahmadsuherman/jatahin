import assert from "node:assert/strict";
import {test} from "node:test";
import {mkdtemp,readdir,readFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import type {Prisma} from "@prisma/client";
import {db} from "../src/server/db";
import {markOnboardingSeen} from "../src/server/services/mark-onboarding-seen";
import {updateTarget} from "../src/server/services/update-target";
import {createCycle} from "../src/server/services/create-cycle";
import {dayKey,parseDay,todayKey} from "../src/lib/calendar";
test("aksi gagal/no-op tidak membuat event; aksi baru dicatat setelah transaksi berhasil tanpa driver database",async t=>{
  const folder=await mkdtemp(join(tmpdir(),"jatahin-actions-test-"));
  const environment={ACTIVITY_API_URL:"http://127.0.0.1:3001/api/activity/events",ACTIVITY_INGEST_SECRET:"fixture-secret",ACTIVITY_OUTBOX_PATH:folder};
  const previous=Object.keys(environment).map(key=>[key,process.env[key]] as const);Object.assign(process.env,environment);
  t.after(async()=>{await rm(folder,{recursive:true,force:true});for(const [key,value]of previous){if(value===undefined)delete process.env[key];else process.env[key]=value;}});
  let existingOnboarding:Date|null=new Date(),updated=1,committed=false;
  const date=parseDay(todayKey()),ends=new Date(date.getTime()+86400000);
  const transaction={
    $queryRaw:async()=>[],
    user:{findUnique:async()=>({onboardingSeenAt:existingOnboarding}),update:async()=>({})},
    dailyTarget:{findFirst:async()=>({targetOn:date,paidAt:new Date()}),updateMany:async()=>({count:updated})},
    cycle:{findUnique:async()=>({id:"fixture-cycle",startsOn:date,endsOn:ends,depositAmount:10000})},
  };
  const mocked=async(callback:(tx:Prisma.TransactionClient)=>Promise<unknown>)=>{committed=false;const result=await callback(transaction as unknown as Prisma.TransactionClient);committed=true;return result;};
  const originalTransaction=db.$transaction;
  db.$transaction=mocked as typeof db.$transaction;
  t.after(()=>{db.$transaction=originalTransaction;});
  await markOnboardingSeen("fixture-user");assert.equal((await readdir(folder)).length,0);
  await createCycle("fixture-user",{startsOn:dayKey(date),endsOn:dayKey(ends),depositAmount:10000,requestKey:"b205c340-d424-44d2-b7fa-8c06925b9ee4"});assert.equal((await readdir(folder)).length,0);
  existingOnboarding=null;await markOnboardingSeen("fixture-user");assert.equal(committed,true);assert.equal((await readdir(folder)).length,1);
  updated=0;await assert.rejects(updateTarget("fixture-user",{id:"fixture-target",version:1,operation:"unpay",actualAmount:0}));assert.equal(committed,false);assert.equal((await readdir(folder)).length,1);
  updated=1;await updateTarget("fixture-user",{id:"fixture-target",version:1,operation:"unpay",actualAmount:0});assert.equal(committed,true);
  const events=await Promise.all((await readdir(folder)).map(async file=>JSON.parse(await readFile(join(folder,file),"utf8"))));
  assert.deepEqual(events.map(e=>e.eventType).sort(),["onboarding_seen","target_unpaid"]);
});
