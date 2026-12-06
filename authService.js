import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {query} from "../database/db.js";
const userFields="id,username,email,created_at AS \"createdAt\",display_name AS \"displayName\"";
export async function createUser({username,email,password}){
 const hash=await bcrypt.hash(password,12);
 const result=await query(`INSERT INTO users(username,email,password_hash) VALUES($1,$2,$3) RETURNING ${userFields}`,[username,email.toLowerCase(),hash]);
 return result.rows[0];
}
export async function authenticate(username,password){
 const result=await query("SELECT id,username,email,password_hash FROM users WHERE lower(username)=lower($1)",[username]);
 const user=result.rows[0];if(!user||!(await bcrypt.compare(password,user.password_hash)))return null;
 return {id:user.id,username:user.username,email:user.email};
}
export function issueToken(user){return jwt.sign({sub:user.id},process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||"12h",issuer:"hells-api",audience:"hells-web"});}
export async function getUser(id){
 const result=await query(`SELECT ${userFields} FROM users WHERE id=$1`,[id]);return result.rows[0]||null;
}