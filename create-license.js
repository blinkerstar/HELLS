import "dotenv/config";
import crypto from "node:crypto";
import {query,pool} from "./db.js";
const key=process.argv[2];const days=Number(process.argv[3]||30);const username=process.argv[4]||null;
if(!key||key.length<16||!Number.isInteger(days)||days<1){console.error("Uso: npm run create-admin-license -- CLAVE_LARGA 30 [usuario]");process.exitCode=1;}
else{
 try{
  const user=username?(await query("SELECT id FROM users WHERE username=$1",[username])).rows[0]:null;
  if(username&&!user)throw new Error("Usuario no encontrado");
  const hash=crypto.createHash("sha256").update(key).digest("hex");
  await query("INSERT INTO licenses(key_hash,user_id,status,expires_at) VALUES($1,$2,'available',NOW()+($3::text||' days')::interval)",[hash,user?.id||null,String(days)]);
  console.log("Licencia creada. La clave se almacena como hash; guárdala de forma segura.");
 }catch(e){console.error(e.message);process.exitCode=1;}
}await pool.end();