import {config} from "./config.js"
import app from "./app.js"

const PORT = config.PORT;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})