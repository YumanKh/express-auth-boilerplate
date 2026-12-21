import express from "express"
import cookieParser from "cookie-parser"
import helmet from "helmet"
import cors from "cors"
import {config} from "./config.js"
const app = express()

app.set("trust proxy", 1)
app.use(helmet())
app.use(cors({credentials: true, origin: config.FRONTEND_URL}))
app.use(express.json())
app.use(cookieParser())


export default app