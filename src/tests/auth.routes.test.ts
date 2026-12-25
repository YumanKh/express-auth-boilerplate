import supertest from "supertest"
import app from "../app.js"
import { describe, it, expect, beforeEach } from "vitest"
import { prisma } from "../lib/prisma.js"
import { config } from "../config.js"


if (!config.DATABASE_URL?.includes("auth_boilerplate_test")) {
    throw new Error("Tests must run on the test database")
}

const getRefreshCookie = (response: supertest.Response) => {
    const cookies = response.headers["set-cookie"] as unknown as string[]
    return cookies.find((cookie) => cookie.startsWith("refreshToken="))!
};

const getRefreshToken = (response: supertest.Response) => {
    return getRefreshCookie(response).split(";")[0].replace("refreshToken=", "")
};

beforeEach(async () => {
    await prisma.refreshToken.deleteMany()
    await prisma.user.deleteMany()
});


describe("POST /auth/register", () => {
    it("should return 201 when registered successfully", async () => {
        const res = await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        expect(res.status).toBe(201)
    })

    it("should return 409 when with registering with an already existing email", async () => {
        await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        expect(res.status).toBe(409)
    })

    it("should return 400 when with invalid username", async () => {
        const res = await supertest(app).post("/auth/register").send({
            name: "T",
            email: "test@test.com",
            password: "password123"
        })

        expect(res.status).toBe(400)
    })

    it("should return 400 when with invalid email", async () => {
        const res = await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "tesest.com",
            password: "password123"
        })

        expect(res.status).toBe(400)
    })

    it("should return 400 when with invalid password", async () => {
        const res = await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "pass"
        })

        expect(res.status).toBe(400)
    })

    it("should return 400 when no fields are filled", async () => {
        const res = await supertest(app).post("/auth/register").send({
            name: "",
            email: "",
            password: ""
        })

        expect(res.status).toBe(400)
    })

    it.todo("should handle server errors gracefully")
})

describe("POST /auth/login", () => {
    it("should return 200 when logged in successfully", async () => {
        await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).post("/auth/login").send({
            email: "test@test.com",
            password: "password123"
        })

        console.log(res.body)
        expect(res.status).toBe(200)
    })

    it("should return 400 when login fails with invalid credentials", async () => {
        await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).post("/auth/login").send({
            email: "test@test.com",
            password: "password"
        })

        console.log(res.body)
        expect(res.status).toBe(400)
    })

    it("should return 401 when login fails with a wrong password", async () => {
        await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).post("/auth/login").send({
            email: "test@test.com",
            password: "password123456"
        })

        console.log(res.body)
        expect(res.status).toBe(401)
    })

    it("should return 401 when login fails with a non existant user", async () => {
        await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).post("/auth/login").send({
            email: "test2@test.com",
            password: "password123"
        })

        console.log(res.body)
        expect(res.status).toBe(401)
    })

    it.todo("should handle server errors gracefully")
})

describe("POST /auth/logout", () => {
    it("should return 200 on a successful logout", async () => {
        await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        await supertest(app).post("/auth/login").send({
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).post("/auth/logout").set("Cookie", "refreshToken=valid-refresh-token")
        console.log(res.body)
        expect(res.status).toBe(200)
    })

    it("should return 401 on a failed logout with wrong token", async () => {
        await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        await supertest(app).post("/auth/login").send({
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).post("/auth/logout")
        console.log(res.body)
        expect(res.status).toBe(401)
    })

    it.todo("should handle server errors gracefully")
})

describe("POST /auth/refresh", () => {
    it("should return 200 on refresh", async () => {
        await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const login = await supertest(app).post("/auth/login").send({
            email: "test@test.com",
            password: "password123"
        })

        const cookies = login.headers["set-cookie"]

        const res = await supertest(app).post("/auth/refresh").set("Cookie", cookies)
        console.log(res.body)
        expect(res.status).toBe(200)
    })

    it("should return 401 if no cookie", async () => {
        await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const login = await supertest(app).post("/auth/login").send({
            email: "test@test.com",
            password: "password123"
        })

        const res = await supertest(app).post("/auth/refresh")
        console.log(res.body)
        expect(res.status).toBe(401)
    })

        it("should return 200 on refresh", async () => {
        await supertest(app).post("/auth/register").send({
            name: "Test User",
            email: "test@test.com",
            password: "password123"
        })

        const login = await supertest(app).post("/auth/login").send({
            email: "test@test.com",
            password: "password123"
        })

        const cookies = "bad-cookie"

        const res = await supertest(app).post("/auth/refresh").set("Cookie", cookies)
        console.log(res.body)
        expect(res.status).toBe(401)
    })

    it.todo("should return server errors gracefully")
})