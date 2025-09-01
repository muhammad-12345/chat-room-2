import { Router } from "express";
import { validate } from "../middlewares/validate.js";
import { SignUpSchema, LoginSchema } from "../schemas/auth.js";
import { postLogin, postLogout, postSignup, getMe } from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();
router.post("/signup", validate(SignUpSchema), postSignup);
router.post("/login", validate(LoginSchema), postLogin);
router.post("/logout", postLogout);
router.get("/me", requireAuth, getMe);
export default router;
