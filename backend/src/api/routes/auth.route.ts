import { Router } from "express"
import { login, register, logout, refresh } from "../controllers/auth.controller.js"
import { registerLimiter, loginLimiter, refreshLimiter } from "../middlewares/auth.limiters.js"

const router = Router()

router.post("/register", registerLimiter, register)
router.post("/login", loginLimiter , login)
router.post("/logout", logout)
router.post("/refresh", refreshLimiter, refresh)

export default router