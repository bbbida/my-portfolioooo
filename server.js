const express = require("express")
const path = require("node:path")
const fs = require("node:fs")

const app = express()
const port = process.env.PORT || 3000
const distDir = path.join(__dirname, "dist")
const indexFile = path.join(distDir, "index.html")

if (!fs.existsSync(indexFile)) {
  console.error("Missing backend/dist/index.html. Build the frontend and copy dist into backend before starting the server.")
  process.exit(1)
}

app.use(express.static(distDir))

app.get("*", (_req, res) => {
  res.sendFile(indexFile)
})

app.listen(port, () => {
  console.log(`Backend server listening on http://localhost:${port}`)
})
