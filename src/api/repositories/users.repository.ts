import { prisma } from "../../lib/prisma.js"

export const modifyUserData = async (userId: number, name?: string, avatar?: string) => {
    return prisma.user.updateMany({
        where: { id: userId },
        data: { name, avatar }
    })
}