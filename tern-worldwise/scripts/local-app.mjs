import { spawn } from 'node:child_process';
import { scryptSync } from 'node:crypto';
const salt='1234567890abcdef1234567890abcdef';
const env={...process.env,DATABASE_URL:'postgresql://tern_test:local-test-only@127.0.0.1:55439/tern_test',DATABASE_URL_UNPOOLED:'postgresql://tern_test:local-test-only@127.0.0.1:55439/tern_test',APP_BASE_URL:'http://localhost:3000',ADMIN_NAME:'editor',ADMIN_PASSWORD_HASH:'scrypt:'+salt+':'+scryptSync('local-test-password',salt,64).toString('hex'),SESSION_SECRET:'local-only-session-secret-01234567890123456789',AI_FILL_ENABLED:'false',OPENAI_API_KEY:'',MAIL_TRANSPORT:'file',ADMIN_EMAIL:'editor@example.invalid'};
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','--hostname','127.0.0.1'],{env,stdio:'inherit',windowsHide:true});
process.on('SIGINT',()=>child.kill());
