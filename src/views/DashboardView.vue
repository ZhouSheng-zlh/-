<script setup>

import * as echarts from 'echarts'
import { ElMessage, ElMessageBox } from 'element-plus'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()

const rows = ref([
  { id: 1, project: 'Road Project A', overtime: 'true', hours: 3.5, created_at: '2024-04-10 10:30' },
  { id: 2, project: 'Bridge Maintenance B', overtime: 'false', hours: 2, created_at: '2024-04-09 13:00' },
  { id: 3, project: 'Pipeline Fix C', overtime: 'true', hours: 4.5, created_at: '2024-04-08 08:00' },
  { id: 4, project: 'Bridge Maintenance B', overtime: 'true', hours: 3, created_at: '2024-04-07 16:45' },
  { id: 5, project: 'Tunnel Cleaning D', overtime: 'false', hours: 8.1, created_at: '2024-04-05 11:43' },
])

const projectStats = computed(() => {
  const m = new Map()
  for (const r of rows.value) {
    const key = r.project || '-'
    const prev = m.get(key) || { overtimeTrue: 0, overtimeFalse: 0 }
    const isTrue = String(r.overtime).toLowerCase() === 'true'
    m.set(key, {
      overtimeTrue: prev.overtimeTrue + (isTrue ? 1 : 0),
      overtimeFalse: prev.overtimeFalse + (isTrue ? 0 : 1),
    })
  }
  const projects = Array.from(m.keys())
  const overtimeTrue = projects.map((p) => Number(m.get(p)?.overtimeTrue || 0))
  const overtimeFalse = projects.map((p) => Number(m.get(p)?.overtimeFalse || 0))
  return { projects, overtimeTrue, overtimeFalse }
})

const chartEl = ref()
let chart
let ro

function renderChart() {
  if (!chart) return
  const s = projectStats.value
  chart.setOption(
    {
      grid: { left: 44, right: 20, top: 30, bottom: 46 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: s.projects,
        axisTick: { alignWithLabel: true },
      },
      yAxis: { type: 'value', minInterval: 1 },
      series: [
        {
          type: 'bar',
          name: 'true',
          data: s.overtimeTrue,
          barWidth: 16,
          itemStyle: { borderRadius: [6, 6, 0, 0] },
        },
        {
          type: 'bar',
          name: 'false',
          data: s.overtimeFalse,
          barWidth: 16,
          itemStyle: { borderRadius: [6, 6, 0, 0] },
        },
      ],
      legend: { bottom: 0 },
    },
    { notMerge: true }
  )
}

function onLogout() {
  auth.logout()
  router.replace({ name: 'login' })
}

async function onDeleteRow(row) {
  if (!auth.isAdmin) return

  const ok = await ElMessageBox.confirm(`确认删除 id=${row.id} 吗？`, '提示', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => true)
    .catch(() => false)

  if (!ok) return
  rows.value = rows.value.filter((r) => r.id !== row.id)
  ElMessage.success('已删除')
}

onMounted(() => {
  chart = echarts.init(chartEl.value)
  renderChart()

  ro = new ResizeObserver(() => chart?.resize())
  ro.observe(chartEl.value)
})

watch(
  projectStats,
  () => {
    renderChart()
  },
  { deep: true }
)

onBeforeUnmount(() => {
  ro?.disconnect?.()
  chart?.dispose?.()
})
</script>

<template>
  <div class="layout">
    <header class="topbar">
      <div class="topbar-left">
        <div class="app-title">工单管理与图表展示</div>
        <div class="app-subtitle">面试测试页（模拟数据）</div>
      </div>
      <el-button type="danger" plain @click="onLogout">退出登录</el-button>
    </header>

    <main class="content">
      <el-row :gutter="16">
        <el-col :xs="24" :lg="16">
          <el-card shadow="never">
            <template #header>
              <div class="card-title">Tasks</div>
            </template>

            <el-table :data="rows" border height="420" row-key="id" table-layout="fixed">
              <el-table-column prop="id" label="id" width="70" />
              <el-table-column prop="project" label="project" width="180" show-overflow-tooltip />
              <el-table-column prop="overtime" label="overtime" width="110" align="center">
                <template #default="{ row }">
                  <el-tag :type="String(row.overtime).toLowerCase() === 'true' ? 'success' : 'info'">{{
                    row.overtime
                    }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="hours" label="hours" width="100" align="right">
                <template #default="{ row }">
                  {{ Number(row.hours).toFixed(1) }}
                </template>
              </el-table-column>
              <el-table-column prop="created_at" label="created_at" width="180" />
              <el-table-column v-if="auth.isAdmin" label="Actions" width="120" align="center" fixed="right">
                <template #default="{ row }">
                  <el-button type="danger" size="small" @click="onDeleteRow(row)">Delete</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>


        <el-col :xs="24" :lg="8" class="right-col">
          <el-card shadow="never" class="chart-card">
            <template #header>
              <div class="card-title">概要</div>
            </template>
            <div ref="chartEl" class="chart"></div>
          </el-card>
        </el-col>
      </el-row>
    </main>
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  background: #f5f7fb;
}

.topbar {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
}

.topbar-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.app-title {
  font-size: 18px;
  font-weight: 700;
  line-height: 1.1;
  color: #111827;
}

.app-subtitle {
  font-size: 12px;
  color: #6b7280;
}

.content {
  padding: 16px;
  max-width: 1200px;
  margin: 0 auto;
}

.card-title {
  font-weight: 600;
}

.right-col {
  margin-top: 16px;
}

@media (min-width: 1200px) {
  .right-col {
    margin-top: 0;
  }
}

.chart-card {
  height: 100%;
}

.chart {
  width: 100%;
  height: 420px;
}
</style>
