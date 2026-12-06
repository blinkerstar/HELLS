import {Router} from "express";
import {activate} from "../controllers/licenseController.js";
import {requireAuth} from "../middleware/auth.js";
const router=Router();router.post("/activate",requireAuth,activate);export default router;