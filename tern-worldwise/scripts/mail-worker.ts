import "dotenv/config";
import { notifyAdminOfSubmission } from "../src/server/notifications/service";
import { prisma } from "../src/lib/prisma";
// One bounded batch per scheduler invocation, independent of AI.
try {for(let i=0;i<10;i++){if(!await notifyAdminOfSubmission())break;}}finally{await prisma.$disconnect();}
