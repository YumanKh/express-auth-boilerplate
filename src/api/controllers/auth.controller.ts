import { makeUser } from "../services/auth.service.js"
import type { Request, Response } from "express"
import { registerSchema } from "../../schemas/auth.schema.js"

export const register = async (req: Request, res: Response) => {
    const result = registerSchema.safeParse(req.body)

    if (!result.success) {
        res.status(400).json({ error: "Invalid Request Body" })
        return
    }

    const userData = result.data

    try {
        const { user, tokens } = await makeUser(userData.name, userData.email, userData.password, userData.avatar)
        
        res.status(201).cookie("refreshToken", tokens.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === "production", maxAge: 30 * 24 * 60 * 60 * 100, sameSite: "strict", path: "/auth" }).json({ user, accessToken: tokens.accessToken })
        return
    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" })
    }
}