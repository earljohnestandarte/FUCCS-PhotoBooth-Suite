import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'
import basicSsl from '@vitejs/plugin-basic-ssl';

// https://vitejs/dev/config/
export default defineConfig({
  plugins: [
    svgr(),
    react(),
    basicSsl() // This plugin handles the https server config
  ],
  // You no longer need the 'server' block for https
})