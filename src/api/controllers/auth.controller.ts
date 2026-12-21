import { logUser, makeUser, logoutUser, refreshTokens } from "../services/auth.service.js"
import type { Request, Response } from "express"
import { registerSchema, loginSchema } from "../../schemas/auth.schema.js"
import { config } from "../../config.js"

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
    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const login = async (req: Request, res: Response) => {
    const result = loginSchema.safeParse(req.body)

    if (!result.success) {
        res.status(400).json({ error: "Invalid Request Body" })
        return
    }
    
    const loginData = result.data

    try {
        const userData = await logUser(loginData.email, loginData.password)
        if (!userData) {
            res.status(401).json({ error: "Invalid Credentials" })
            return
        }

        res.status(200).cookie("refreshToken", userData.tokens.refreshToken, { httpOnly: true, secure: config.NODE_ENV === "production", maxAge: 30 * 24 * 60 * 60 * 1000, sameSite: "strict", path: "/auth" }).json({ user: userData.user, accessToken: userData.tokens.accessToken })
    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const logout = async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refreshToken

    if (!refreshToken) {
        res.status(400).json({ error: "Unable to Logout" })
        return
    }

    try {
        await logoutUser(refreshToken)
        res.clearCookie("refreshToken", { path: "/auth" }).status(200).json({ message: "Logout Successful" })
    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const refresh = async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refreshToken

    if (!refreshToken) {
        res.status(400).json({ error: "Unable to Refresh Token" })
        return
    }

    try {
        const result = await refreshTokens(refreshToken)
        if (!result) {
            res.status(401).json({ error: "Invalid Refresh Token" })
            return
        }

        res.status(200).cookie("refreshToken", result.tokens.refreshToken, { httpOnly: true, secure: config.NODE_ENV === "production", maxAge: 30 * 24 * 60 * 60 * 1000, sameSite: "strict", path: "/auth" }).json({ user: result.user, accessToken: result.tokens.accessToken })
    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" })
    }
}