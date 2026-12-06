import crypto from "node:crypto";
import {pool} from "../database/db.js";
const hashKey=key=>crypto.createHash("sha256").update(key).digest("hex");
function remaining(expiresAt){
 if(!expiresAt)return "Sin vencimiento";
 const ms=new Date(expiresAt)-Date.now();if(ms<=0)return "Expirada";
 const days=Math.floor(ms/86400000),hours=Math.floor(ms%86400000/3600000);
 return `${days} días, ${hours} horas`;
}
function publicLicense(row,deviceBound=false){return row?{status:row.status,expiresAt:row.expires_at,remaining:remaining(row.expires_at),deviceBound}:null;}
export async function findUserLicense(userId){
 const result=await pool.query("SELECT status,expires_at FROM licenses WHERE user_id=$1 ORDER BY created_at DESC LIMIT 1",[userId]);
 return publicLicense(result.rows[0]);
}
export async function activateLicense(userId,key,device){
 const client=await pool.connect();
 try{
  await client.query("BEGIN");
  const result=await client.query("SELECT id,status,expires_at,user_id FROM licenses WHERE key_hash=$1 FOR UPDATE",[hashKey(key)]);
  const row=result.rows[0];
  if(!row)throw new Error("Clave de licencia no válida");
  if(row.status==="revoked")throw new Error("La licencia fue revocada");
  if(row.expires_at&&new Date(row.expires_at)<=new Date()){
   await client.query("UPDATE licenses SET status='expired' WHERE id=$1",[row.id]);
   throw new Error("La licencia está vencida");
  }
  if(row.user_id&&row.user_id!==userId)throw new Error("La licencia está asociada a otra cuenta");
  if(row.status==="active"&&row.user_id===userId){
   await client.query("COMMIT");
   return publicLicense(row,true);
  }
  await client.query("UPDATE licenses SET user_id=$1,status='active',activated_at=COALESCE(activated_at,NOW()) WHERE id=$2",[userId,row.id]);
  const deviceHash=crypto.createHash("sha256").update(`${userId}:${device.os||""}:${device.browser||""}`).digest("hex");
  await client.query("INSERT INTO devices(user_id,device_hash,label) VALUES($1,$2,$3) ON CONFLICT(user_id,device_hash) DO UPDATE SET last_seen=NOW()",[userId,deviceHash,`${device.os||"Dispositivo"} / ${device.browser||"Navegador"}`.slice(0,120)]);
  await client.query("COMMIT");
  return publicLicense({...row,status:"active"},true);
 }catch(error){
  await client.query("ROLLBACK").catch(()=>{});
  throw error;
 }finally{client.release();}
}