import {randomUUID} from "node:crypto";
import {mkdir,writeFile,rename,readdir,readFile,unlink} from "node:fs/promises";
import {resolve} from "node:path";
export interface ActivityMetadata {
  eventType:"user_registered"|"user_logged_in"|"period_created"|"routine_created"|"routine_updated"|"routine_archived"|"routine_reordered"|"routines_applied"|"target_paid"|"target_unpaid"|"target_actual_updated"|"extra_expense_created"|"extra_expense_updated"|"extra_expense_deleted"|"reminder_preference_changed"|"onboarding_seen";
  entityType:"user"|"cycle"|"routine"|"target"|"expense"|"reminder";
  entityId:string;
  idempotencyKey?:string;
  count?:number;
}
const queuePath=()=>resolve(process.env.ACTIVITY_OUTBOX_PATH||".activity-outbox");
export function activityConfigured() {
  try {
    const url=new URL(process.env.ACTIVITY_API_URL||"");
    return Boolean(process.env.ACTIVITY_INGEST_SECRET&&url.pathname==="/api/activity/events"&&(url.protocol==="https:"||url.protocol==="http:"&&["127.0.0.1","localhost"].includes(url.hostname)));
  }catch{return false;}
}
export async function enqueueActivity(actorUserId:string,meta:ActivityMetadata) {
  if(!activityConfigured())return false;
  try{
    const eventId=randomUUID(),requestId=randomUUID();
    const event={eventId,requestId,occurredAt:new Date().toISOString(),actorUserId,eventType:meta.eventType,entityType:meta.entityType,entityId:meta.entityId,
      idempotencyKey:meta.idempotencyKey||eventId,schemaVersion:1,payload:meta.count===undefined?{}:{count:meta.count}};
    const directory=queuePath();await mkdir(directory,{recursive:true,mode:0o700});
    const temporary=resolve(directory,eventId+".pending"),destination=resolve(directory,eventId+".json");
    await writeFile(temporary,JSON.stringify(event),{mode:0o600,flag:"wx"});await rename(temporary,destination);
    return true;
  }catch{console.error("Pencatatan aktivitas belum berhasil; aksi budgeting tetap tersimpan.");return false;}
}
let running:Promise<{sent:number;pending:number}>|undefined;
export function flushActivityQueue(limit=100):Promise<{sent:number;pending:number}> {
  if(running)return running;
  running=flush(limit).finally(()=>{running=undefined;});return running;
}
async function flush(limit:number) {
  if(!activityConfigured())return {sent:0,pending:0};
  const directory=queuePath();let files:string[];
  try{files=(await readdir(directory)).filter(name=>/^[a-f0-9-]{36}\.json$/.test(name)).sort();}catch{return {sent:0,pending:0};}
  let sent=0;
  for(const file of files.slice(0,Math.min(limit,100))) {
    try{
      const content=await readFile(resolve(directory,file),"utf8");
      const response=await fetch(process.env.ACTIVITY_API_URL!,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+process.env.ACTIVITY_INGEST_SECRET},
        body:content,redirect:"error",cache:"no-store",signal:AbortSignal.timeout(2000)});
      if(response.status!==202)break;
      const confirmation:unknown=await response.json();
      if(!confirmation||typeof confirmation!=="object"||!("accepted" in confirmation)||confirmation.accepted!==true)break;
      await unlink(resolve(directory,file));sent++;
    }catch{break;}
  }
  return {sent,pending:files.length-sent};
}
