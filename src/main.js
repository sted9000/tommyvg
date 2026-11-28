import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './styles/forms.css'
import './styles/scene.css'
import { initAuth } from './lib/auth'

initAuth()

const app = createApp(App)
app.use(router)
app.mount('#app')
