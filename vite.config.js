import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' supaya build boleh dibuka dari mana-mana folder (Netlify, GitHub Pages, artifact)
export default defineConfig({ plugins: [react()], base: './' })
