import { fetchJson } from "@/shared/lib/http-client";
import type { Question, GetRandomParams } from "@/types/question_types";
export const getAllQuestions=()=>fetchJson<{items:Question[];total:number}>("/api/questions");
export const getQuestionById=(id:string)=>fetchJson<Question>("/api/questions/"+encodeURIComponent(id));
export async function get_random_questions(params:GetRandomParams={},signal?:AbortSignal){return {data:await fetchJson<Question[]>("/api/questions/random?limit="+(params.limit??10),{signal})};}
