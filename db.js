import pg from "pg";
const {Pool}=pg;
if(!process.env.DATABASE_URL)throw new Error("DATABASE_URL no está configurada");
export const pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_SSL==="true"?{rejectUnauthorized:true}:false,max:10,idleTimeoutMillis:30000,connectionTimeoutMillis:5000});
export async function query(text,params=[]){return pool.query(text,params);}