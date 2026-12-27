import supertest from "supertest"
import app from "../app.js"
import { describe, it, expect, beforeEach } from "vitest"
import { prisma } from "../lib/prisma.js"
import { config } from "../config.js"


if (!config.DATABASE_URL?.includes("auth_boilerplate_test")) {
    throw new Error("Tests must run on the test database")
}

beforeEach(async () => {
    await prisma.refreshToken.deleteMany()
    await prisma.user.deleteMany()
});

describe("PATCH /users/me/data", () => {
    it("should return 200 when user modifies username", async () => {
        const register = await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).patch("/users/me/data").set("Authorization", `Bearer ${register.body.accessToken}`).send({
            name: "New Name"
        })

        expect(res.status).toBe(200)
    })

    it("should return 200 when user modifies email", async () => {
        const register = await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).patch("/users/me/data").set("Authorization", `Bearer ${register.body.accessToken}`).send({
            email: "newemail@test.com"
        })

        expect(res.status).toBe(200)
    })

    it("should return 400 when user provides invalid name", async () => {
        const register = await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).patch("/users/me/data").set("Authorization", `Bearer ${register.body.accessToken}`).send({
            name: "",
        })

        expect(res.status).toBe(400)
    })

    it("should return 400 when user provides invalid email", async () => {
        const register = await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).patch("/users/me/data").set("Authorization", `Bearer ${register.body.accessToken}`).send({
            email: "invalid-email",
        })

        expect(res.status).toBe(400)
    })

    it("should return 401 when user uses an invalid token", async () => {
        await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).patch("/users/me/data").set("Authorization", `Bearer invalid`).send({
            email: "newemail@test.com"
        })

        expect(res.status).toBe(401)
    })

    it("should return 404 when the user is not found", async () => {
        const register = await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        await prisma.user.deleteMany()

        const res = await supertest(app).patch("/users/me/data").set("Authorization", `Bearer ${register.body.accessToken}`).send({
            name: "New Name",
        })

        expect(res.status).toBe(404)
    })

    it.todo("should return server errors gracefully")
})

describe("PATCH /users/me/password", () => {
    it("should return 200 when user modifies password", async () => {
        const register = await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).patch("/users/me/password").set("Authorization", `Bearer ${register.body.accessToken}`).send({
            currentPassword: "password123",
            newPassword: "newpassword123"
        })

        expect(res.status).toBe(200)
    })

    it("should return 400 when user provides invalid password", async () => {
        const register = await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).patch("/users/me/password").set("Authorization", `Bearer ${register.body.accessToken}`).send({
            currentPassword: "password123",
            newPassword: "new"
        })

        expect(res.status).toBe(400)
    })

    it("should return 401 when user uses an invalid token", async () => {
        await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).patch("/users/me/password").set("Authorization", `Bearer invalid`).send({
            currentPassword: "password123",
            newPassword: "new"
        })

        expect(res.status).toBe(401)
    })

    it.todo("should return server errors gracefully")
})

describe("DELETE /users/me", () => {
    it("should return 200 when user deletes account", async () => {
        const register = await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).delete("/users/me").set("Authorization", `Bearer ${register.body.accessToken}`).send({
            password: "password123"
        })

        expect(res.status).toBe(200)
    })

    it("should return 400 when user provides invalid password", async () => {
        const register = await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).delete("/users/me").set("Authorization", `Bearer ${register.body.accessToken}`).send({
            password: "wrong"
        })

        expect(res.status).toBe(400)
    })

    it("should return 401 when user uses an invalid password", async () => {
        const register = await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).delete("/users/me").set("Authorization", `Bearer ${register.body.accessToken}`).send({
            password: "wrongpassword"
        })

        expect(res.status).toBe(401)
    })

    it("should return 401 when user uses an invalid token", async () => {
        await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).delete("/users/me").set("Authorization", `Bearer invalid`)

        expect(res.status).toBe(401)
    })

    it.todo("should return server errors gracefully")
})