import express from "express"

const app = express()
const port = process.env.PORT ?? 3000

app.get("/api/health", (_, res) => {
  res.status(200).send({ status: "ok" })
})

app.listen(port, () => {
  console.log(`Listening on port: ${port}`)
})
