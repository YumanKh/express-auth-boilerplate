import { modifyUserData } from "../repositories/users.repository.js"

export const updateUserData = async (userId: number, name?: string, avatar?: string) => {
    const result = await modifyUserData(userId, name, avatar)
    if (result.count === 0) return null

    return true
}