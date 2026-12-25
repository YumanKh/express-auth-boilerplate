import type { Request, Response } from "express"
import { updateUserDataSchema } from "../../schemas/users.schema.js"
import { updateUserData } from "../services/users.service.js"

export const updateData = async (req: Request, res: Response) => {
    const userId = req.userId
    const result = updateUserDataSchema.safeParse(req.body)

    if (!userId) {
        res.status(401).json({ error: "Unauthorized" })
        return
    }

    if (!result.success) {
        res.status(400).json({ error: "Invalid Request Body" })
        return
    }

    try {
        const updated = await updateUserData(userId, result.data.name, result.data.avatar)

        if (!updated) {
            res.status(404).json({ error: "User Not Found" })
            return
        }

        res.status(200).json({ updated: true })
    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" })
    }
}