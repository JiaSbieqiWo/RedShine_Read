import { ref, computed } from 'vue'
// 导入定义数据模块的函数
import { defineStore } from 'pinia'

// 定义数据模块
export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  const doubleCount = computed(() => count.value * 2)
  function increment() {
    count.value++
  }

  return { count, doubleCount, increment }
})
