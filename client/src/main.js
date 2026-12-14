import "@fontsource/ubuntu-sans-mono/400.css"
import "@fontsource/ubuntu-sans-mono/500.css"
import "./styles/tokens.css"
import "./styles/base.css"

import { createApp } from "vue"
import { createPinia } from "pinia"

import App from "./App.vue"
import router from "./router"

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount("#app")
