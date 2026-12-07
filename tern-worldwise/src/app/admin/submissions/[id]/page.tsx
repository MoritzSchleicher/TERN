import { requireAdminPage } from "@/server/auth/session";
import { getSubmission } from "@/server/moderation/service";
import SubmissionEditor from "@/features/moderation/SubmissionEditor";
import { notFound } from "next/navigation";
import { HttpError } from "@/server/http";
export default async function SubmissionPage({params}:{params:Promise<{id:string}>}) {const {id}=await params;await requireAdminPage("/admin/submissions/"+id);try{const data=await getSubmission(id);return <SubmissionEditor initial={JSON.parse(JSON.stringify(data))}/>;}catch(e){if(e instanceof HttpError&&e.status===404)notFound();throw e;}}
