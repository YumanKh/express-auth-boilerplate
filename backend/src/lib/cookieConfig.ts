import { config } from "../config.js"

export const COOKIE_CONFIG = {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    maxAge: 30 * 24 * 60 * 60 * 1000,
    sameSite: "strict",
    path: "/auth"
} as const