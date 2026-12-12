import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import ThemeSwitcher from './components/ThemeSwitcher.vue'
import ThemeAmbientBg from './components/ThemeAmbientBg.vue'
import ThemeShowcase from './components/ThemeShowcase.vue'
import InteractiveMaterialFilter from './components/InteractiveMaterialFilter.vue'
import './custom.css'

export default {
  extends: DefaultTheme,
  Layout() {
    return h(DefaultTheme.Layout, null, {
      'layout-top': () => h(ThemeAmbientBg),
      'nav-bar-content-after': () => h(ThemeSwitcher)
    })
  },
  enhanceApp({ app }) {
    app.component('ThemeShowcase', ThemeShowcase)
    app.component('InteractiveMaterialFilter', InteractiveMaterialFilter)
  }
}
