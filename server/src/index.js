import createExpressApp from "./app.js"

const port = process.env.BACKEND_PORT ?? 3000
const expressApp = createExpressApp()

expressApp.listen(port, () => {
  console.log(`Listening on port: ${port}`)
})
