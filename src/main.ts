import { createApp } from 'vue';
import './styles/kof-episode-bg.css';
import './styles/kof-design-system.css';
import App from './App.vue';
import router from './router';
import { createPinia } from 'pinia';

const baseUrl = import.meta.env.BASE_URL.replace(/\/?$/, '/');
/** Fichier dans public/ : PNG, JPG ou WebP */
const backgroundFile = 'background.png';
document.documentElement.style.setProperty('--kof-bg-image-url', `url("${baseUrl}${backgroundFile}")`);

const app = createApp(App);
app.use(router);
app.use(createPinia());
app.mount('#app');
