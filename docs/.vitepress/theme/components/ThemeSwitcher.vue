<script setup lang="ts">
import { onMounted } from 'vue'
import { BOOK_THEMES, useBookTheme } from '../useBookTheme'

const { currentTheme, setTheme, initTheme } = useBookTheme()

onMounted(() => {
  initTheme()
})
</script>

<template>
  <div class="book-theme-switcher" role="group" aria-label="切换电子书主题">
    <button
      v-for="t in BOOK_THEMES"
      :key="t.id"
      type="button"
      class="theme-pill"
      :class="{ active: currentTheme === t.id }"
      :title="t.label"
      @click="setTheme(t.id)"
    >
      <span class="pill-dot" :style="{ backgroundColor: t.dot }" />
      <span class="pill-text">{{ t.short }}</span>
    </button>
  </div>
</template>

<style scoped>
.book-theme-switcher {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 12px;
  padding: 3px;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
}

.theme-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  border: none;
  background: transparent;
  color: var(--vp-c-text-2);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.theme-pill:hover {
  color: var(--vp-c-text-1);
}

.theme-pill.active {
  background: var(--vp-button-brand-bg);
  color: var(--vp-button-brand-text);
}

.pill-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
}

@media (max-width: 767px) {
  .book-theme-switcher {
    margin-left: 6px;
  }
  .theme-pill {
    padding: 4px 7px;
    font-size: 11px;
  }
}
</style>
