import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Caminhos relativos: o site funciona em qualquer endereço, inclusive no GitHub Pages.
  base: './',
})
