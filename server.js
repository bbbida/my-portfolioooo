const express = require("express")
const app = express()
const port = process.env.PORT || 3000

app.get("/", (req, res) => {
  res.send(
    "Backend is separated from the frontend app. Use the frontend root directory for Next.js deployment."
  )
})

app.listen(port, () => {
  console.log(`Backend server listening on http://localhost:${port}`)
  console.log("Frontend app should be deployed from the frontend root directory.")
})
