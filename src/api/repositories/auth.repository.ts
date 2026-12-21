import { prisma } from "../../lib/prisma.js"

export const createUser = async (name: string, email: string, hashedPassword: string, avatar?: string) => {
    return prisma.user.create({
        data: {
            name: name,
            email,
            password: hashedPassword,
            avatar: avatar ?? null
        },
        select: {
            id: true,
            email: true,
            name: true
        }
    })
}

export const createRefreshToken = async (hashedToken: string, expiresAt: Date, userId: number) => {
    return prisma.refreshToken.create({
        data: {
            hashedToken,
            expiresAt,
            userId,
        },
    });
};