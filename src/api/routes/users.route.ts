import { Router } from "express"
import { deleteAccount, updateData, updatePassword } from "../controllers/user.controller.js"
import { requireAuth } from "../middlewares/requireAuth.js"

const router = Router()

router.patch("/me/data", requireAuth, updateData)
router.patch("/me/password", requireAuth, updatePassword)
router.delete("/me", requireAuth, deleteAccount)

export default router