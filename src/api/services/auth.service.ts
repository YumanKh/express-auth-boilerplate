import {signAccessToken, hashToken} from "../../lib/token.js"
import { hashPassword } from "../../lib/password.js"
import { createUser } from "../repositories/auth.repository.js"
import { createRefreshToken } from "../repositories/auth.repository.js"
import bcrypt from "bcryptjs"
import crypto from "crypto"


const REFRESH_TOKEN_DURATION_MS = 30 * 24 * 60 * 60 * 1000

const issueToken = async (userId: number) => {
    const accessToken = signAccessToken(userId)
    const refreshToken = crypto.randomBytes(48).toString("hex")

    await createRefreshToken(hashToken(refreshToken), new Date(Date.now() + REFRESH_TOKEN_DURATION_MS), userId)

    return { accessToken: accessToken, refreshToken: refreshToken }
}

export const makeUser = async (name: string, email: string, password: string, avatar?: string) => {
    const hashedPassword = await hashPassword(password)
    const user = await createUser(name, email, hashedPassword, avatar)
    const tokens = await issueToken(user.id)

    return { user, tokens } 
}