import { z } from "zod"

export const updateUserDataSchema = z.object({
    name: z.string().min(3).max(15).optional(),
    email: z.string().email().optional(),
    avatar: z.base64().max(2_000_000).optional()
}).refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: "At least one field is required"
})

export const updateUserPasswordSchema = z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(10).max(128)
})

export const deleteUserSchema = z.object({
    password: z.string().min(10)
})