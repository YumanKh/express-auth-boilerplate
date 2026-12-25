import { Router } from "express"
import { updateData, updatePassword } from "../controllers/user.controller.js"
import { requireAuth } from "../middlewares/requireAuth.js"

const router = Router()

router.patch("/me/data", requireAuth, updateData)
router.patch("/me/password", requireAuth, updatePassword)

export default router