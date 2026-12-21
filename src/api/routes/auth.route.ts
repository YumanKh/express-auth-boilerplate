import { Router } from "express"
import { login, register } from "../controllers/auth.controller.js"
import { registerLimiter, loginLimiter } from "../middlewares/auth.limiters.js"


const router = Router()

router.post("/register", registerLimiter, register)
router.post("/login", loginLimiter , login)

export default router