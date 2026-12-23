import {signAccessToken, hashToken} from "../../lib/token.js"
import { hashPassword, comparePassword } from "../../lib/password.js"
import { generateDeviceId } from "../../lib/deviceId.js"
import { createUser, getUserByEmail, createRefreshToken, deleteRefreshToken, findRefreshToken, deleteRefreshTokenById, getUser } from "../repositories/auth.repository.js"
import crypto from "crypto"

const REFRESH_TOKEN_DURATION_MS = 30 * 24 * 60 * 60 * 1000

const issueToken = async (userId: number) => {
    const accessToken = signAccessToken(userId)
    const refreshToken = crypto.randomBytes(48).toString("hex")

    await createRefreshToken(hashToken(refreshToken), new Date(Date.now() + REFRESH_TOKEN_DURATION_MS), userId)

    return { accessToken: accessToken, refreshToken: refreshToken }
}

export const registerUser = async (name: string, email: string, password: string, avatar?: string) => {
    const hashedPassword = await hashPassword(password)
    const user = await createUser(name, email, hashedPassword, avatar)
    const tokens = await issueToken(user.id)
    const deviceId = generateDeviceId()

    return { user, tokens, deviceId } 
}
    
export const logUser = async (email: string, password: string) => {
    const user = await getUserByEmail(email)
    if (!user) return null

    const { password: _, ...safeUser } = user

    const isPasswordValid = await comparePassword(password, user.password)
    if (!isPasswordValid) return null

    const tokens = await issueToken(user.id)

    const deviceId = generateDeviceId()

    return { user: safeUser, tokens, deviceId }
}

export const logoutUser = async (refreshToken: string) => {
    return await deleteRefreshToken(hashToken(refreshToken))
}

export const refreshTokens = async (refreshToken: string) => {
    const hashedToken = hashToken(refreshToken)
    const token = await findRefreshToken(hashedToken)

    if (!token) {
        return null
    }

    if (token.expiresAt.getTime() < Date.now()) {
        await deleteRefreshTokenById(token.id)
        return null
    }

    const user = await getUser(token.userId)
    if (!user) {
        return null
    }

    await deleteRefreshTokenById(token.id)
    const { refreshToken: newRefreshToken, accessToken } = await issueToken(token.userId)
    return { user, tokens: { accessToken: accessToken, refreshToken: newRefreshToken } }
};