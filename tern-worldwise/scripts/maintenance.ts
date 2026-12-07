import "dotenv/config";
import { prisma } from "../src/lib/prisma";
// Explicit operator invocation; never run as part of a page request.
const cutoff=new Date(Date.now()-90*86400000);
try{
 await prisma.$transaction([
  prisma.adminSession.deleteMany({where:{expiresAt:{lt:new Date()}}}),
  prisma.rateBucket.deleteMany({where:{expiresAt:{lt:new Date()}}}),
  prisma.questionSubmission.updateMany({where:{email:{not:null}},data:{email:null,termsAccepted:null}}),
  prisma.questionSubmission.deleteMany({where:{status:"rejected",updatedAt:{lt:cutoff}}}),
 ]);
}finally{await prisma.$disconnect();}
