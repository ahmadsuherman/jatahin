import {after} from "next/server";
import {enqueueActivity,flushActivityQueue,type ActivityMetadata} from "./queue";
export {activityConfigured,flushActivityQueue,type ActivityMetadata} from "./queue";
export async function reportActivity(actorUserId:string,meta:ActivityMetadata) {
  if(await enqueueActivity(actorUserId,meta)) {
    try{after(async()=>{await flushActivityQueue(5);});}catch{/* Cron dapat mengirim antrean yang tersimpan. */}
  }
}
