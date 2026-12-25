import express from "express"
import authRouter from "./api/routes/auth.route.js"
import userRouter from "./api/routes/users.route.js"
import cookieParser from "cookie-parser"
import helmet from "helmet"
import cors from "cors"
import {config} from "./config.js"
const app = express()

app.set("trust proxy", 1)
app.use(helmet())
app.use(cors({credentials: true, origin: config.FRONTEND_URL}))
app.use(express.json({limit: "5mb"}))
app.use(cookieParser())
app.use("/auth", authRouter)
app.use("/users", userRouter)

export default app