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

export const getUser = async (userId: number) => {
    return prisma.user.findUnique({
        where: { id: userId },
        select: {
            id: true,
            email: true,
            name: true,
            password: true
        }
    })
}

export const getUserByEmail = async (email: string) => {
    return prisma.user.findUnique({
        where: { email },
        select: { 
            id: true, 
            email: true, 
            name: true, 
            password: true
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

export const deleteRefreshToken = async (hashedToken: string) => {
    return prisma.refreshToken.deleteMany({
        where: { hashedToken },
    });
}

export const deleteRefreshTokenById = async (tokenId: number) => {
    return prisma.refreshToken.delete({
        where: { id: tokenId },
    });
};

export const findRefreshToken = async (hashedToken: string) => {
    return prisma.refreshToken.findUnique({
        where: { hashedToken },
        select: {
            id: true,
            userId: true,
            expiresAt: true,
        },
    });
};