"use client";
import { useRef, useState } from "react";
import { categorySchema, type Draft, limits, parseCoordinate } from "@/features/questions/contracts";
import { ApiError, fetchJson, type FieldError } from "@/shared/lib/http-client";
import type { getSubmission } from "@/server/moderation/service";
type Submission = Awaited<ReturnType<typeof getSubmission>>;
export default function SubmissionEditor({ initial }: { initial: Submission }) {
 const [draft,setDraft]=useState<Draft>(initial.draft),[revision,setRevision]=useState(initial.revision),[published,setPublished]=useState(initial.published);
 const [message,setMessage]=useState(""),[errors,setErrors]=useState<FieldError[]>([]),[busy,setBusy]=useState(false),[reason,setReason]=useState("");
 const [lat,setLat]=useState(initial.draft.lat?.toString()??""),[lng,setLng]=useState(initial.draft.lng?.toString()??"");
 const lock=useRef(false);
 const feedback=(field:string)=><small id={field+"-error"} className="field-error">{errors.filter(e=>e.field===field).map(e=>e.message).join(" ")}</small>;
 const update=<K extends keyof Draft>(key:K,value:Draft[K])=>setDraft(current=>({...current,[key]:value}));
 async function act(action:"save"|"publish"|"reject"|"withdraw") {
  if(lock.current)return;lock.current=true;setBusy(true);setMessage("");setErrors([]);
  try {
   const coords:{lat:number|null;lng:number|null}={lat:null,lng:null}; const issues:FieldError[]=[];
   for(const key of ["lat","lng"] as const){try{coords[key]=parseCoordinate(key==="lat"?lat:lng,key)??null;}catch(e){issues.push({field:key,message:(e as Error).message});}}
   if(issues.length)throw new ApiError("Bitte die Koordinaten prüfen.",400,issues);
   const result=await fetchJson<{revision:number}>("/api/admin/submissions/"+initial.id,{method:"PATCH",body:JSON.stringify({action,revision,draft:{...draft,...coords},reason})});
   setRevision(result.revision);if(action==="publish")setPublished(true);if(action==="reject"||action==="withdraw")setPublished(false);
   setMessage(action==="publish"?"Veröffentlicht. Die Frage ist im Spiel verfügbar.":action==="save"?"Entwurf gespeichert. Der Spielinhalt wurde nicht geändert.":action==="reject"?"Beitrag abgelehnt.":"Freigabe zurückgenommen.");
  }catch(e){setMessage((e as Error).message);if(e instanceof ApiError)setErrors(e.details);}finally{lock.current=false;setBusy(false);}
 }
 let preview:{lat:number;lng:number}|null=null;
 try{const a=parseCoordinate(lat,"lat"),b=parseCoordinate(lng,"lng");if(a!==undefined&&b!==undefined)preview={lat:a,lng:b};}catch{}
 return <><section><a href="/admin">← Eingangsliste</a><h1>Beitrag bearbeiten</h1><p>{published?"Veröffentlicht · Änderungen bleiben bis zur erneuten Freigabe Entwurf.":"Noch nicht veröffentlicht"}</p>
 {initial.legacyReview&&<p>Altbestand: technisch verarbeitet, aber nicht freigegeben. Antworten und Antwortindex prüfen.</p>}
 {initial.duplicateOf&&<p>Duplikatverdacht: <a href={"/admin/submissions/"+initial.duplicateOf}>ähnlichen Beitrag vergleichen</a></p>}
 <details><summary>Unveränderte Originaleinreichung</summary><dl>{Object.entries(initial.original).map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value??"Nicht angegeben"}</dd></div>)}</dl></details>
 <form onSubmit={e=>{e.preventDefault();void act("save");}}>
 <label htmlFor="question">Frage<input id="question" value={draft.question} maxLength={limits.question} onChange={e=>update("question",e.target.value)} aria-describedby="question-error"/>{feedback("question")}</label>
 <div className="fields">{draft.answers.map((answer,index)=><label key={index} htmlFor={"answer-"+index}>Antwort {index+1}{!answer&&" · zu ergänzen"}<input id={"answer-"+index} value={answer} maxLength={limits.answer} onChange={e=>update("answers",draft.answers.map((a,i)=>i===index?e.target.value:a))} aria-describedby={"answers."+index+"-error"}/>{feedback("answers."+index)}</label>)}
 <label htmlFor="correctIndex">Richtige Antwort – bewusst auswählen<select id="correctIndex" value={draft.correctIndex} onChange={e=>update("correctIndex",Number(e.target.value))}>{draft.answers.map((_,i)=><option key={i} value={i}>Antwort {i+1}</option>)}</select>{feedback("correctIndex")}</label>
 <label htmlFor="category">Kategorie{!draft.category&&" · zu ergänzen"}<select id="category" value={draft.category??""} onChange={e=>update("category",e.target.value?categorySchema.parse(e.target.value):null)}><option value="">Bitte wählen</option><option value="history">Geschichte</option><option value="geography">Geografie</option><option value="culture">Kultur</option><option value="nature">Natur</option></select>{feedback("category")}</label>
 <label htmlFor="country">Land{!draft.country&&" · zu ergänzen"}<input id="country" value={draft.country} maxLength={limits.country} onChange={e=>update("country",e.target.value)}/>{feedback("country")}</label>
 <label htmlFor="lat">Breitengrad{!lat&&" · zu ergänzen"}<input id="lat" value={lat} onChange={e=>setLat(e.target.value)}/>{feedback("lat")}</label>
 <label htmlFor="lng">Längengrad{!lng&&" · zu ergänzen"}<input id="lng" value={lng} onChange={e=>setLng(e.target.value)}/>{feedback("lng")}</label></div>
 <p>Dezimalgrad, z. B. 48,5°N / 7,8°E. S und W werden negativ.</p>
 {preview&&<p>Ortsvorschau: {preview.lat}, {preview.lng} · <a href={"https://www.openstreetmap.org/?mlat="+preview.lat+"&mlon="+preview.lng+"#map=6/"+preview.lat+"/"+preview.lng} target="_blank" rel="noreferrer">Auf Karte prüfen (OpenStreetMap)</a></p>}
 <label htmlFor="fact">Wissenshäppchen{!draft.fact&&" · zu ergänzen"}<textarea id="fact" rows={4} value={draft.fact} maxLength={limits.fact} onChange={e=>update("fact",e.target.value)}/>{feedback("fact")}</label>
 <label htmlFor="source">Redaktionelle Quelle (optional)<input id="source" value={draft.source} maxLength={limits.source} onChange={e=>update("source",e.target.value)}/>{feedback("source")}</label>
 <label htmlFor="reason">Begründung bei Ablehnung<textarea id="reason" value={reason} maxLength={1000} onChange={e=>setReason(e.target.value)}/></label>
 <div role="status" aria-live="polite">{message}</div><div className="actions"><button disabled={busy}>Entwurf speichern</button><button type="button" disabled={busy} onClick={()=>void act("publish")}>Veröffentlichen</button><button type="button" disabled={busy} onClick={()=>void act("reject")}>Mit Begründung ablehnen</button>{published&&<button type="button" disabled={busy} onClick={()=>void act("withdraw")}>Freigabe zurücknehmen</button>}</div></form></section>
 <section><h2>Admin-Benachrichtigung</h2><p>Versandstatus: {initial.notification?.status??"Kein Auftrag (Altbestand)"} · Versuche: {initial.notification?.attempts??0}</p><button disabled={busy} onClick={async()=>{setBusy(true);try{await fetchJson("/api/admin/submissions/"+initial.id+"/notify",{method:"POST"});setMessage("Benachrichtigung zum Versand vorgemerkt.");}catch(e){setMessage((e as Error).message);}finally{setBusy(false);}}}>Admin-Mail erneut vormerken</button><h2>Entscheidungsverlauf</h2>{initial.events.map(event=><p key={event.id}>{new Date(event.createdAt).toLocaleString("de-DE")} · {event.actor} · {event.action} {event.reason}</p>)}<p>Neue Entscheidungen werden nach erneutem Öffnen angezeigt.</p></section></>;
}
