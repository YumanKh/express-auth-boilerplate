import { getUserPassword, modifyUserData, modifyUserPassword } from "../repositories/users.repository.js"
import { hashPassword, comparePassword } from "../../lib/password.js"

export const updateUserData = async (userId: number, name?: string, avatar?: string) => {
    const result = await modifyUserData(userId, name, avatar)
    if (result.count === 0) return null

    return true
}

export const updateUserPassword = async (userId: number, currentPassword: string, newPassword: string) => {
    const user = await getUserPassword(userId)
    if (!user) return null

    const isPasswordValid = await comparePassword(currentPassword, user.password)
    if (!isPasswordValid) return null

    const hashedPassword = await hashPassword(newPassword)
    const result = await modifyUserPassword(userId, hashedPassword)
    if (result.count === 0) return null

    return true
}