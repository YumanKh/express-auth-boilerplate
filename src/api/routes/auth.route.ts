import { Router } from "express"
import { register } from "../controllers/auth.controller.js"
import { registerLimiter } from "../middlewares/auth.limiters.js"

const router = Router()

router.post("/register", registerLimiter, register)

export default router