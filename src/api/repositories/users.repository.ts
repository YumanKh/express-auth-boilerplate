import { prisma } from "../../lib/prisma.js"

export const modifyUserData = async (userId: number, name?: string, email?: string, avatar?: string) => {
    return prisma.user.updateMany({
        where: { id: userId },
        data: { name, email, avatar }
    })
}

export const getUserPassword = async (userId: number) => {
    return prisma.user.findUnique({
        where: { id: userId },
        select: { password: true }
    })
}

export const modifyUserPassword = async (userId: number, hashedPassword: string) => {
    return prisma.user.updateMany({
        where: { id: userId },
        data: { password: hashedPassword }
    })
}

export const removeUser = async (userId: number) => {
    return prisma.user.deleteMany({
        where: { id: userId }
    })
}