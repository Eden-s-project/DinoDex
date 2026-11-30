import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// https://vite.dev/config/
export default defineConfig({
  // Caminho do GitHub Pages: tem que ser o NOME DO REPOSITÓRIO (<usuario>.github.io/DinoDex/).
  // Se o repositório tiver outro nome, troque aqui; o roteador acompanha via import.meta.env.BASE_URL
  base: '/DinoDex/',
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
})
