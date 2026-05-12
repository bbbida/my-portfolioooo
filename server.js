const fs = require("fs")
const path = require("path")

const distServer = path.join(__dirname, "dist", ".next", "standalone", "server.js")
const fallbackFrontend = path.join(__dirname, "..", "frontend")

if (fs.existsSync(distServer)) {
  require(distServer)
} else {
  const { createRequire } = require("module")
  const requireFrontend = createRequire(path.join(fallbackFrontend, "package.json"))
  const next = requireFrontend("next")
  const express = require("express")

  const app = express()
  const port = process.env.PORT || 3000
  const nextApp = next({ dev: false, dir: fallbackFrontend })
  const handle = nextApp.getRequestHandler()

  nextApp.prepare().then(() => {
    app.all("*", (req, res) => handle(req, res))

    app.listen(port, () => {
      console.log(`Backend server running on http://localhost:${port}`)
    })
  }).catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
