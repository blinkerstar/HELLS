import {z} from "zod";
import {activateLicense} from "../services/licenseService.js";
const schema=z.object({key:z.string().min(16).max(200),device:z.object({os:z.string().max(80).optional(),browser:z.string().max(80).optional()}).default({})});
export async function activate(req,res,next){try{const body=schema.parse(req.body);const license=await activateLicense(req.user.id,body.key,body.device);res.json({license});}catch(e){if(e.message.includes("licencia")||e.message.includes("Clave"))return res.status(400).json({error:e.message});next(e);}}