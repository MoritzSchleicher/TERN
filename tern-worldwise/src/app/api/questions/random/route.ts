import { z } from "zod";
import type { Question } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { toQuestionDTO } from "@/lib/helpers/question.dto";
import { ok } from "@/app/api/utils/response";
import { route } from "@/server/http";
export async function GET(req:Request){return route(async()=>{
 const {limit}=z.object({limit:z.coerce.number().int().min(1).max(100).default(10)}).parse(Object.fromEntries(new URL(req.url).searchParams));
 const rows=await prisma.$queryRaw<Question[]>`SELECT * FROM "Question" WHERE status='approved' ORDER BY RANDOM() LIMIT ${limit}`;
 return ok(rows.map(toQuestionDTO));
});}
