import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// JD-cercle — configuration Vite
// - host: true  => accessible depuis le téléphone sur le même réseau local
// - port fixe   => URL stable pour tester sur mobile
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    // Autoriser le tunnel ngrok (accès à distance)
    allowedHosts: ['untruth-itinerary-quake.ngrok-free.dev'],
  },
  preview: {
    host: true,
    port: 4173,
  },
})
