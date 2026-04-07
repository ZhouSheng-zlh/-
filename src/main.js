import { createApp } from 'vue'
import './style.css'
import App from './App.vue'

import 'normalize.css'
import 'element-plus/dist/index.css'
import ElementPlus from 'element-plus'
import { createPinia } from 'pinia'
import router from './router'

createApp(App).use(createPinia()).use(router).use(ElementPlus).mount('#app')
