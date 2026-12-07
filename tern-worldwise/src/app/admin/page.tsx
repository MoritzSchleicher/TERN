import { requireAdminPage } from "@/server/auth/session";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import LogoutButton from "@/features/moderation/LogoutButton";
export default async function AdminPage({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  await requireAdminPage("/admin");
  const parsed=z.object({status:z.enum(["pending","processing","accepted","rejected"]).optional(),page:z.coerce.number().int().min(1).max(100000).default(1)}).safeParse(Object.fromEntries(Object.entries(await searchParams).filter(([,value])=>value!=="")));
  if(!parsed.success)return <section><p role="alert">Ungültiger Filter.</p><a href="/admin">Zum Eingang</a></section>;
  const {status,page}=parsed.data;
  const where=status?{status}:{};
  const [items,total,failed]=await Promise.all([prisma.questionSubmission.findMany({where,orderBy:{createdAt:"desc"},take:20,skip:(page-1)*20,select:{id:true,question:true,status:true,createdAt:true,duplicateOf:true,generatedQuestion:{select:{status:true}},notification:{select:{status:true}}}}),prisma.questionSubmission.count({where}),prisma.adminNotification.count({where:{status:"failed"}})]);
  return <><section><h1>Beiträge prüfen</h1><p>{total} Beiträge · {failed} fehlgeschlagene Admin-Mails</p><LogoutButton/><form><label>Status<select name="status" defaultValue={status??""}><option value="">Alle</option><option value="pending">Eingang</option><option value="processing">In Prüfung</option><option value="accepted">Abgeschlossen / Altbestand</option><option value="rejected">Abgelehnt</option></select></label><button>Filtern</button></form></section><section>{items.length===0?<p>Keine Beiträge in dieser Ansicht.</p>:items.map(item=><article className="entry" key={item.id}><a href={"/admin/submissions/"+item.id}>{item.question}</a><p>{item.generatedQuestion?.status==="approved"?"Veröffentlicht":item.status==="accepted"?"Altbestand – Freigabe prüfen":item.status==="rejected"?"Abgelehnt":item.status==="processing"?"In Prüfung":"Eingang"} · Mail: {item.notification?.status??"Kein Auftrag (Altbestand)"}{item.duplicateOf?" · Duplikatverdacht":""}</p></article>)}<nav className="actions">{page>1&&<a href={"?page="+(page-1)+(status?"&status="+status:"")}>Zurück</a>}{page*20<total&&<a href={"?page="+(page+1)+(status?"&status="+status:"")}>Weitere Beiträge</a>}</nav></section></>;
}
