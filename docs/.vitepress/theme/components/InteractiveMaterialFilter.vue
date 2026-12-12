<script setup lang="ts">
import { withBase } from 'vitepress'
import { computed, ref } from 'vue'

interface MaterialItem {
  title: string
  category: string
  summary: string
  link: string
}

const props = withDefaults(
  defineProps<{
    items?: MaterialItem[]
  }>(),
  {
    items: () => [
      {
        title: '腾讯云 FDE 认证课程（19 节完整版）',
        category: '课程',
        summary: '4 章 19 节智能体工程课：AI 与 Agent 基础、ADP 产品能力、五种模式实战、评测与调优。',
        link: '/materials/fde-course/'
      },
      {
        title: 'AI 如何从文字接龙学会办事',
        category: '漫画',
        summary: '12 页漫画解说：从 Token、幻觉、记忆、RAG、MCP 到智能体闭环的五步升级路线。',
        link: '/materials/ai-cong-wenzi-jielong-xuehui-banshi'
      },
      {
        title: '三套艺术级主题实验室',
        category: '主题',
        summary: '交互式体验酸性金属、弥散光影与东方侘寂三种主题及其色板参数。',
        link: '/themes/showcase'
      },
      {
        title: '阅读指南与目录约定',
        category: '指南',
        summary: '说明电子书章节组织方式、Markdown 写法及交互组件调用方法。',
        link: '/guide/getting-started'
      },
      {
        title: '公开资料索引',
        category: '资料',
        summary: '集中展示对外公开的技术文档、参考手册与演示案例。',
        link: '/materials/overview'
      }
    ]
  }
)

const selectedCategory = ref('全部')
const keyword = ref('')

const categories = computed(() => {
  const unique = Array.from(new Set(props.items.map((item) => item.category)))
  return ['全部', ...unique]
})

const filteredItems = computed(() => {
  const q = keyword.value.trim().toLowerCase()
  return props.items.filter((item) => {
    const matchCategory = selectedCategory.value === '全部' || item.category === selectedCategory.value
    const matchQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q)
    return matchCategory && matchQuery
  })
})
</script>

<template>
  <div class="material-filter">
    <div class="filter-controls">
      <input
        v-model="keyword"
        type="text"
        class="filter-input"
        placeholder="按标题或摘要筛选资料..."
      />
      <div class="category-tabs">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          class="cat-btn"
          :class="{ active: selectedCategory === cat }"
          @click="selectedCategory = cat"
        >
          {{ cat }}
        </button>
      </div>
    </div>

    <div class="material-grid">
      <a
        v-for="item in filteredItems"
        :key="item.title"
        :href="withBase(item.link)"
        class="material-card"
      >
        <div class="card-tag">{{ item.category }}</div>
        <div class="card-title">{{ item.title }}</div>
        <p class="card-summary">{{ item.summary }}</p>
      </a>
    </div>

    <p v-if="filteredItems.length === 0" class="empty-tip">
      没有匹配的公开资料。
    </p>
  </div>
</template>

<style scoped>
.material-filter {
  margin: 1.5rem 0;
}

.filter-controls {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.filter-input {
  width: 100%;
  padding: 0.6rem 0.9rem;
  border-radius: 8px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font-size: 0.95rem;
}

.category-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.cat-btn {
  padding: 0.35rem 0.85rem;
  border-radius: 999px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-2);
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.cat-btn.active {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: var(--vp-c-brand-soft);
}

.material-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1rem;
}

.material-card {
  display: block;
  padding: 1rem 1.15rem;
  border-radius: 10px;
  border: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg-soft);
  text-decoration: none;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.material-card:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-2px);
}

.card-tag {
  display: inline-block;
  font-size: 0.75rem;
  color: var(--vp-c-brand-1);
  margin-bottom: 0.4rem;
}

.card-title {
  font-weight: 600;
  color: var(--vp-c-text-1);
  margin-bottom: 0.35rem;
}

.card-summary {
  margin: 0;
  font-size: 0.88rem;
  color: var(--vp-c-text-2);
  line-height: 1.5;
}

.empty-tip {
  color: var(--vp-c-text-3);
  font-size: 0.9rem;
}
</style>
