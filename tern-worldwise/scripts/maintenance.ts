import "dotenv/config";
import { prisma } from "../src/lib/prisma";
// Explicit operator invocation; never run as part of a page request.
const cutoff=new Date(Date.now()-90*86400000);
try{
 await prisma.$transaction([
  prisma.adminSession.deleteMany({where:{expiresAt:{lt:new Date()}}}),
  prisma.rateBucket.deleteMany({where:{expiresAt:{lt:new Date()}}}),
  // Preserve updatedAt so contact cleanup does not postpone the rejection retention cutoff.
  prisma.$executeRaw`UPDATE "QuestionSubmission" SET "email" = NULL, "termsAccepted" = NULL WHERE "email" IS NOT NULL OR "termsAccepted" IS NOT NULL`,
  prisma.questionSubmission.deleteMany({where:{status:"rejected",updatedAt:{lt:cutoff}}}),
 ]);
}finally{await prisma.$disconnect();}
