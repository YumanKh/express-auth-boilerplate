import { Router } from "express"
import { updateData } from "../controllers/user.controller.js"
import { requireAuth } from "../middlewares/requireAuth.js"

const router = Router()

router.patch("/me/data", requireAuth, updateData)

export default router