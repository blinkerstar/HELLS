import {z} from "zod";
import {createUser,authenticate,issueToken,getUser} from "../services/authService.js";
import {findUserLicense} from "../services/licenseService.js";
const registerSchema=z.object({username:z.string().trim().min(3).max(32).regex(/^[a-zA-Z0-9_.-]+$/),email:z.string().email().max(254),password:z.string().min(10).max(128)});
const loginSchema=z.object({username:z.string().min(3).max(32),password:z.string().min(1).max(128)});
export async function register(req,res,next){try{const data=registerSchema.parse(req.body);const user=await createUser(data);res.status(201).json({token:issueToken(user),account:user,license:null});}catch(e){if(e.code==="23505")return res.status(409).json({error:"El usuario o correo ya está registrado"});next(e);}}
export async function login(req,res,next){try{const data=loginSchema.parse(req.body);const user=await authenticate(data.username,data.password);if(!user)return res.status(401).json({error:"Usuario o contraseña incorrectos"});res.json({token:issueToken(user),account:user,license:await findUserLicense(user.id)});}catch(e){next(e);}}
export async function me(req,res,next){try{const account=await getUser(req.user.id);if(!account)return res.status(404).json({error:"Cuenta no encontrada"});res.json({account,license:await findUserLicense(req.user.id)});}catch(e){next(e);}}
export function logout(req,res){res.json({ok:true,message:"Token de cliente descartado. Los JWT expiran según su configuración."});}