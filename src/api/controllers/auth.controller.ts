import { logUser, registerUser, logoutUser, refreshTokens } from "../services/auth.service.js"
import type { Request, Response } from "express"
import { registerSchema, loginSchema } from "../../schemas/auth.schema.js"
import { COOKIE_CONFIG } from "../../lib/cookieConfig.js"
import { generateDeviceId } from "../../lib/deviceId.js"
import { Prisma } from "@prisma/client"

export const register = async (req: Request, res: Response) => {
    const result = registerSchema.safeParse(req.body)

    if (!result.success) {
        res.status(400).json({ error: "Invalid Request Body" })
        return
    }

    const userData = result.data

    try {
        const { user, tokens, deviceId } = await registerUser(userData.name, userData.email, userData.password, userData.avatar)
        
        res.status(201).cookie("deviceId", deviceId, COOKIE_CONFIG).cookie("refreshToken", tokens.refreshToken, COOKIE_CONFIG).json({ user, accessToken: tokens.accessToken })
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            res.status(409).json({ error: "User with this email already exists" })
            return
        }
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

        res.status(200).cookie("deviceId", userData.deviceId, COOKIE_CONFIG).cookie("refreshToken", userData.tokens.refreshToken, COOKIE_CONFIG).json({ user: userData.user, accessToken: userData.tokens.accessToken })
    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const logout = async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refreshToken

    if (!refreshToken) {
        res.status(401).json({ error: "Unable to Logout" })
        return
    }

    try {
        await logoutUser(refreshToken)
        res.clearCookie("deviceId", { path: "/auth" }).clearCookie("refreshToken", { path: "/auth" }).status(200).json({ message: "Logout Successful" })
    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" })
    }
}

export const refresh = async (req: Request, res: Response) => {
    const refreshToken = req.cookies.refreshToken
    const deviceId = req.cookies.deviceId ?? generateDeviceId()

    if (!refreshToken) {
        res.status(401).json({ error: "Unable to Refresh Token" })
        return
    }

    try {
        const result = await refreshTokens(refreshToken)
        if (!result) {
            res.status(401).json({ error: "Invalid Refresh Token" })
            return
        }

        res.status(200).cookie("deviceId", deviceId, COOKIE_CONFIG).cookie("refreshToken", result.tokens.refreshToken, COOKIE_CONFIG).json({ user: result.user, accessToken: result.tokens.accessToken })
    } catch (error) {
        res.status(500).json({ error: "Internal Server Error" })
    }
}