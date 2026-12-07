import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import { HttpError } from "@/server/http";
export type AdminMail={to:string;subject:string;text:string;messageId:string};
export type MailAdapter=(mail:AdminMail)=>Promise<void>;
export async function deliverAdminMail(mail:AdminMail){
 if(process.env.MAIL_TRANSPORT==="file"){
  if(process.env.NODE_ENV==="production")throw new Error("File transport is local-only");
  const dir=path.resolve(process.env.MAIL_OUTBOX_DIR??".local-test/mail");await mkdir(dir,{recursive:true});
  await writeFile(path.join(dir,mail.messageId.replace(/[^a-zA-Z0-9_-]/g,"_")+".json"),JSON.stringify(mail,null,2),{mode:0o600});return;
 }
 if(process.env.MAIL_TRANSPORT!=="smtp"||!process.env.SMTP_HOST||!process.env.MAIL_FROM)throw new Error("Mail is not configured");
 const transport=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT??587),secure:process.env.SMTP_SECURE==="true",requireTLS:process.env.SMTP_SECURE!=="true",auth:process.env.SMTP_USER?{user:process.env.SMTP_USER,pass:process.env.SMTP_PASSWORD}:undefined,connectionTimeout:10000,socketTimeout:20000});
 try{await transport.sendMail({...mail,from:process.env.MAIL_FROM});}finally{transport.close();}
}
export async function notifyAdminOfSubmission(adapter:MailAdapter=deliverAdminMail){
 const now=new Date();
 const candidate=await prisma.adminNotification.findFirst({where:{OR:[{status:"pending",nextAttemptAt:{lte:now}},{status:"sending",leaseUntil:{lt:now}}]},orderBy:{createdAt:"asc"}});
 if(!candidate)return false;
 if(candidate.attempts>=5){await prisma.adminNotification.updateMany({where:{id:candidate.id,attempts:{gte:5}},data:{status:"failed",leaseToken:null,leaseUntil:null,lastError:"Maximale Versandversuche erreicht."}});return true;}
 const token=randomUUID();
 const claim=await prisma.adminNotification.updateMany({where:{id:candidate.id,attempts:candidate.attempts,OR:[{status:"pending",nextAttemptAt:{lte:now}},{status:"sending",leaseUntil:{lt:now}}]},data:{status:"sending",leaseToken:token,leaseUntil:new Date(Date.now()+120000),attempts:{increment:1}}});
 if(!claim.count)return true;
 try{
  const item=await prisma.questionSubmission.findUniqueOrThrow({where:{id:candidate.submissionId},select:{id:true,question:true,createdAt:true}});
  const base=process.env.APP_BASE_URL,to=process.env.ADMIN_EMAIL;
  if(!base||!to)throw new Error("Mail configuration missing");
  const url=new URL("/admin/submissions/"+item.id,base);
  if(!["http:","https:"].includes(url.protocol))throw new Error("Invalid base URL");
  await adapter({to,subject:"TERN: Neue Frage zur Prüfung",text:"Eine Frage ist eingegangen.\n\n"+item.question+"\nEingang: "+item.createdAt.toISOString()+"\n\nBeitrag prüfen: "+url.href+"\nAnmeldung mit Adminname und Passwort erforderlich.",messageId:"<tern-"+candidate.id+"@"+url.hostname+">"});
  await prisma.adminNotification.updateMany({where:{id:candidate.id,leaseToken:token},data:{status:"sent",sentAt:new Date(),leaseUntil:null,leaseToken:null,lastError:null}});
 }catch{
  const attempts=candidate.attempts+1;
  await prisma.adminNotification.updateMany({where:{id:candidate.id,leaseToken:token},data:{status:attempts>=5?"failed":"pending",nextAttemptAt:new Date(Date.now()+60000*2**(attempts-1)),leaseUntil:null,leaseToken:null,lastError:"Versand fehlgeschlagen. Mailkonfiguration und Erreichbarkeit prüfen."}});
 }
 return true;
}
export async function requeueNotification(submissionId:string){
 const submission=await prisma.questionSubmission.findUnique({where:{id:submissionId},select:{id:true}});if(!submission)throw new HttpError(404,"Beitrag nicht gefunden.");
 return prisma.$transaction(async tx=>{
  const notification=await tx.adminNotification.upsert({where:{submissionId},create:{submissionId},update:{}});
  const changed=await tx.adminNotification.updateMany({where:{id:notification.id,status:{not:"sending"}},data:{status:"pending",attempts:0,nextAttemptAt:new Date(),lastError:null}});
  if(!changed.count)throw new HttpError(409,"Versand läuft bereits. Bitte später prüfen.");
  return {queued:true};
 });
}
