import type { Request, Response } from "express"
import { deleteUserSchema, updateUserDataSchema, updateUserPasswordSchema } from "../../schemas/users.schema.js"
import { deleteUserAccount, updateUserData, updateUserPassword } from "../services/users.service.js"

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
        const updated = await updateUserData(userId, result.data.name, result.data.email, result.data.avatar)

        if (!updated) {
            res.status(404).json({ error: "User Not Found" })
            return
        }

        res.status(200).json({ updated: true })
    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const updatePassword = async (req: Request, res: Response) => {
    const userId = req.userId
    const result = updateUserPasswordSchema.safeParse(req.body)

    if (!userId) {
        res.status(401).json({ error: "Unauthorized" })
        return
    }

    if (!result.success) {
        res.status(400).json({ error: "Invalid Request Body" })
        return
    }

    try {
        const updated = await updateUserPassword(userId, result.data.currentPassword, result.data.newPassword)

        if (!updated) {
            res.status(401).json({ error: "Invalid Credentials" })
            return
        }

        res.status(200).json({ updated: true })
    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const deleteAccount = async (req: Request, res: Response) => {
    const userId = req.userId
    const result = deleteUserSchema.safeParse(req.body)

    if (!userId) {
        res.status(401).json({ error: "Unauthorized" })
        return
    }

    if (!result.success) {
        res.status(400).json({ error: "Invalid Request Body" })
        return
    }

    try {
        const deleted = await deleteUserAccount(userId, result.data.password)

        if (!deleted) {
            res.status(401).json({ error: "Invalid Credentials" })
            return
        }

        res.status(200).clearCookie("refreshToken", { path: "/auth" }).clearCookie("deviceId", { path: "/auth" }).json({ deleted: true })
    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" })
    }
}