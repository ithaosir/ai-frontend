<template>
  <div class="detail">
    <van-nav-bar
      :title="`${fordata.city}旅游规划`"
      left-arrow
      left-text="返回"
      @click-left="router.back()"
    />

    <section class="hero">
      <div class="hero-row">
        <h1 class="hero-title">{{ fordata.city || '目的地' }}</h1>
        <span class="hero-days">{{ fordata.day || 0 }} 天</span>
      </div>
      <p class="hero-sub">AI 定制行程 · 餐饮 / 住宿 / 娱乐一站安排</p>
      <div class="hero-chips">
        <span class="chip">预算 ¥{{ fordata.money || '不限' }}</span>
        <span class="chip">共 {{ fordata.day || 0 }} 天</span>
      </div>
    </section>

    <div v-if="loading" class="state">
      <van-loading size="26" vertical>AI 正在为你规划行程…</van-loading>
      <div class="skeleton">
        <div v-for="n in 3" :key="n" class="skeleton-card">
          <span class="skeleton-bar w40"></span>
          <span class="skeleton-bar"></span>
          <span class="skeleton-bar w80"></span>
        </div>
      </div>
    </div>

    <div v-else-if="error" class="state">
      <van-icon name="warning-o" size="44" class="state-icon" />
      <p class="state-text">{{ error }}</p>
      <van-button type="primary" round size="small" @click="fetchPlan">
        重新加载
      </van-button>
    </div>

    <template v-else>
      <div v-if="days.length" class="days">
        <article v-for="d in days" :key="d.day" class="day-card">
          <header class="day-head">
            <span class="day-no">DAY {{ d.day }}</span>
            <h2 class="day-theme">{{ d.theme || `第 ${d.day} 天` }}</h2>
          </header>
          <ul class="timeline">
            <li
              v-for="(item, index) in d.items"
              :key="index"
              class="timeline-item"
              :class="`type-${item.type}`"
            >
              <span class="dot">
                <van-icon :name="TYPE_META[item.type].icon" />
              </span>
              <div class="item-body">
                <div class="item-meta">
                  <span class="item-time">{{ item.time || '行程' }}</span>
                  <span class="item-tag">{{ TYPE_META[item.type].label }}</span>
                </div>
                <h3 class="item-title">{{ item.title }}</h3>
                <p v-if="item.desc" class="item-desc">{{ item.desc }}</p>
              </div>
            </li>
          </ul>
        </article>

        <div class="actions">
          <van-button block round plain type="primary" @click="fetchPlan">
            重新生成攻略
          </van-button>
        </div>
      </div>

      <div v-else-if="planText" class="text-card">
        <pre class="plan-text">{{ planText }}</pre>
      </div>

      <div v-else class="state">
        <van-icon name="notes-o" size="44" class="state-icon" />
        <p class="state-text">暂时没有生成攻略，换个目的地试试吧</p>
      </div>
    </template>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { http } from '../utils/request'

const route = useRoute()
const router = useRouter()

const fordata = reactive({
  city: '',
  money: '',
  day: '',
})

const loading = ref(true)
const error = ref('')
const days = ref([])
const planText = ref('')

/** /chat 接口联调前先用假数据，接口可用后改成 false 即可 */
const USE_MOCK = true

const MOCK_THEMES = [
  '初见 · 经典打卡',
  '文化深度漫游',
  '自然与休闲',
  '本地美食探索',
  '城市周边一日游',
  '购物与夜生活',
]

const MOCK_SPOTS = [
  '老城历史街区',
  '城市博物馆',
  '中央公园',
  '滨江步道',
  '艺术创意园区',
  '城市观景台',
]

const MOCK_FOODS = [
  '本地特色小吃街',
  '人气老字号餐厅',
  '江景餐厅',
  '夜市美食广场',
  '街角咖啡与甜点',
]

const MOCK_STAYS = [
  '市中心舒适酒店',
  '老城区特色民宿',
  '河景精品酒店',
  '交通枢纽商务酒店',
]

const MOCK_FUNS = [
  '夜游灯光秀',
  'Livehouse 现场演出',
  '手作体验工坊',
  '滨江夜市漫步',
  '温泉 SPA 放松',
]

function pickMock(list, index) {
  return list[index % list.length]
}

function buildMockPlan(city, money, dayCount) {
  const total = Math.min(Math.max(Number(dayCount) || 1, 1), 10)
  const dailyBudget = Math.round((Number(money) || 0) / total) || 0

  const days = Array.from({ length: total }, (_, index) => {
    const day = index + 1
    const items = []

    if (day === 1) {
      items.push({
        time: '抵达',
        type: 'traffic',
        title: `抵达${city} · 入住酒店`,
        desc: '建议选择地铁沿线的酒店，放下行李后开始行程。',
      })
    }

    items.push(
      {
        time: '上午',
        type: 'sight',
        title: `${city}${pickMock(MOCK_SPOTS, index)}`,
        desc: '上午人流较少，建议提前 30 分钟到达，慢慢逛约 2 小时。',
      },
      {
        time: '午餐',
        type: 'meal',
        title: pickMock(MOCK_FOODS, index),
        desc: dailyBudget
          ? `建议人均 ${Math.max(Math.round(dailyBudget * 0.15), 30)} 元左右。`
          : '当地特色菜值得一试，避开 12 点高峰更从容。',
      },
      {
        time: '下午',
        type: 'sight',
        title: `${city}${pickMock(MOCK_SPOTS, index + 3)}`,
        desc: '午后安排轻松一些，拍照 + 咖啡歇脚，节奏不赶。',
      },
      {
        time: '住宿',
        type: 'stay',
        title: pickMock(MOCK_STAYS, index),
        desc: dailyBudget
          ? `按每天约 ${dailyBudget} 元预算，可选中心地段的中档酒店。`
          : '优先选择交通便利、评分 4.5 分以上的酒店。',
      },
      {
        time: '晚上',
        type: 'fun',
        title: pickMock(MOCK_FUNS, index),
        desc: '晚上安排娱乐活动，结束后步行回酒店即可。',
      },
    )

    return {
      day,
      theme: `${city} ${pickMock(MOCK_THEMES, index)}`,
      items,
    }
  })

  return { days }
}

/** 模拟 /chat 请求：假数据 + 800ms 延迟，方便看到 loading 效果 */
function mockChatRequest({ city, money, day }) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(buildMockPlan(city, money, day))
    }, 800)
  })
}

const TYPE_META = {
  meal: { icon: 'shop-o', label: '餐饮' },
  stay: { icon: 'hotel-o', label: '住宿' },
  fun: { icon: 'smile-o', label: '娱乐' },
  sight: { icon: 'photo-o', label: '景点' },
  traffic: { icon: 'logistics', label: '交通' },
  other: { icon: 'notes-o', label: '行程' },
}

const TYPE_ALIAS = {
  餐饮: 'meal',
  吃饭: 'meal',
  美食: 'meal',
  早餐: 'meal',
  午餐: 'meal',
  晚餐: 'meal',
  住宿: 'stay',
  酒店: 'stay',
  民宿: 'stay',
  娱乐: 'fun',
  休闲: 'fun',
  夜生活: 'fun',
  景点: 'sight',
  观光: 'sight',
  游玩: 'sight',
  交通: 'traffic',
  出行: 'traffic',
}

const SLOT_META = {
  breakfast: { label: '早餐', type: 'meal' },
  lunch: { label: '午餐', type: 'meal' },
  dinner: { label: '晚餐', type: 'meal' },
  meal: { label: '餐饮', type: 'meal' },
  meals: { label: '餐饮', type: 'meal' },
  food: { label: '餐饮', type: 'meal' },
  hotel: { label: '住宿', type: 'stay' },
  stay: { label: '住宿', type: 'stay' },
  accommodation: { label: '住宿', type: 'stay' },
  entertainment: { label: '娱乐', type: 'fun' },
  fun: { label: '娱乐', type: 'fun' },
  night: { label: '夜生活', type: 'fun' },
  morning: { label: '上午', type: 'sight' },
  afternoon: { label: '下午', type: 'sight' },
  evening: { label: '晚上', type: 'sight' },
  transport: { label: '交通', type: 'traffic' },
  traffic: { label: '交通', type: 'traffic' },
  早餐: { label: '早餐', type: 'meal' },
  午餐: { label: '午餐', type: 'meal' },
  晚餐: { label: '晚餐', type: 'meal' },
  餐饮: { label: '餐饮', type: 'meal' },
  吃饭: { label: '餐饮', type: 'meal' },
  住宿: { label: '住宿', type: 'stay' },
  酒店: { label: '住宿', type: 'stay' },
  娱乐: { label: '娱乐', type: 'fun' },
  景点: { label: '景点', type: 'sight' },
  交通: { label: '交通', type: 'traffic' },
  上午: { label: '上午', type: 'sight' },
  下午: { label: '下午', type: 'sight' },
  晚上: { label: '晚上', type: 'sight' },
}

function pickType(value, fallback) {
  if (typeof value === 'string') {
    const key = value.trim()
    if (TYPE_ALIAS[key]) return TYPE_ALIAS[key]
    const lower = key.toLowerCase()
    if (TYPE_META[lower]) return lower
    if (SLOT_META[lower]) return SLOT_META[lower].type
  }
  return fallback
}

function toItem(value, fallbackLabel, fallbackType) {
  if (value == null) return null

  if (typeof value === 'string') {
    const text = value.trim()
    return text
      ? { type: fallbackType, time: fallbackLabel, title: text, desc: '' }
      : null
  }

  if (Array.isArray(value)) {
    const text = value
      .map((entry) =>
        typeof entry === 'string'
          ? entry
          : entry?.title || entry?.name || entry?.place || '',
      )
      .filter(Boolean)
      .join('、')
    return text
      ? { type: fallbackType, time: fallbackLabel, title: text, desc: '' }
      : null
  }

  if (typeof value === 'object') {
    const title =
      value.title ||
      value.name ||
      value.place ||
      value.activity ||
      value.label ||
      ''
    const desc =
      value.desc ||
      value.description ||
      value.detail ||
      value.note ||
      value.tips ||
      value.content ||
      value.text ||
      ''
    const time = value.time || value.period || value.slot || fallbackLabel
    const type = pickType(value.type || value.category, fallbackType)

    if (!title && !desc) return null
    return {
      type,
      time,
      title: title || desc,
      desc: title ? desc : '',
    }
  }

  return null
}

function normalizeDay(day, index) {
  if (typeof day === 'string') {
    const item = toItem(day, '', 'other')
    return { day: index + 1, theme: '', items: item ? [item] : [] }
  }

  if (!day || typeof day !== 'object') {
    return { day: index + 1, theme: '', items: [] }
  }

  const items = []
  const list = Array.isArray(day.items)
    ? day.items
    : Array.isArray(day.schedule)
      ? day.schedule
      : Array.isArray(day.activities)
        ? day.activities
        : Array.isArray(day.plans)
          ? day.plans
          : null

  if (list) {
    list.forEach((entry) => {
      const item = toItem(
        entry,
        '',
        pickType(entry && typeof entry === 'object' ? entry.type : '', 'other'),
      )
      if (item) items.push(item)
    })
  } else {
    Object.keys(day).forEach((key) => {
      const meta = SLOT_META[key]
      if (!meta) return
      const item = toItem(day[key], meta.label, meta.type)
      if (item) items.push(item)
    })
  }

  const dayNo = Number(day.day ?? day.index ?? day.dayNo) || index + 1
  const theme = day.theme || day.title || day.name || day.subtitle || ''
  return { day: dayNo, theme, items }
}

function normalizeDays(list) {
  return list.map(normalizeDay).filter((day) => day.items.length)
}

function normalizePlan(raw) {
  if (raw == null) return { days: [], text: '' }
  if (typeof raw === 'string') return { days: [], text: raw.trim() }
  if (Array.isArray(raw)) return { days: normalizeDays(raw), text: '' }

  const source =
    raw.days ||
    raw.itinerary ||
    raw.plan ||
    raw.travelPlan ||
    raw.travel_plan ||
    raw.schedule

  if (Array.isArray(source)) {
    return { days: normalizeDays(source), text: '' }
  }
  if (source && typeof source === 'object') {
    return { days: normalizeDays(Object.values(source)), text: '' }
  }

  if (raw.data && typeof raw.data === 'object' && raw.data !== raw) {
    const nested = normalizePlan(raw.data)
    if (nested.days.length || nested.text) return nested
  }

  const text = ['content', 'text', 'answer', 'result', 'message', 'reply', 'guide', 'summary']
    .map((key) => raw[key])
    .find((value) => typeof value === 'string' && value.trim())
  if (text) return { days: [], text: text.trim() }

  return { days: [], text: JSON.stringify(raw, null, 2) }
}

async function fetchPlan() {
  if (!fordata.city) {
    error.value = '缺少目的地信息，请返回首页重新规划'
    loading.value = false
    return
  }

  loading.value = true
  error.value = ''
  days.value = []
  planText.value = ''

  try {
    const params = {
      city: fordata.city,
      money: fordata.money,
      day: fordata.day,
    }
    const raw = USE_MOCK
      ? await mockChatRequest(params)
      : await http.post('/chat', params)
    const plan = normalizePlan(raw)
    days.value = plan.days
    planText.value = plan.text
  } catch (err) {
    const message = err?.message || ''
    error.value = /^请求失败/.test(message) ? '攻略生成失败，请稍后重试' : message || '攻略生成失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fordata.city = String(route.query.city ?? '')
  fordata.money = String(route.query.money ?? '')
  fordata.day = String(route.query.day ?? '')
  fetchPlan()
})
</script>

<style scoped>
.detail {
  min-height: 100%;
  padding-bottom: 70px;
  background: #f2f3f5;
}

.hero {
  padding: 20px 20px 26px;
  color: #fff;
  background:
    radial-gradient(circle at 100% 0%, rgba(255, 255, 255, 0.28), transparent 45%),
    linear-gradient(135deg, #1989fa 0%, #45b7f5 55%, #6bd3ff 100%);
  border-radius: 0 0 22px 22px;
}

.hero-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.hero-title {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  letter-spacing: 1px;
}

.hero-days {
  flex-shrink: 0;
  padding: 4px 12px;
  font-size: 13px;
  background: rgba(255, 255, 255, 0.22);
  border-radius: 999px;
}

.hero-sub {
  margin: 8px 0 16px;
  font-size: 13px;
  opacity: 0.9;
}

.hero-chips {
  display: flex;
  gap: 10px;
}

.chip {
  padding: 6px 12px;
  font-size: 13px;
  background: rgba(255, 255, 255, 0.18);
  border-radius: 8px;
}

.state {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 20px;
  text-align: center;
}

.state-icon {
  color: #c8c9cc;
}

.state-text {
  margin: 12px 0 20px;
  font-size: 14px;
  color: #646566;
}

.skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  margin-top: 24px;
}

.skeleton-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  background: #fff;
  border-radius: 12px;
}

.skeleton-bar {
  display: block;
  height: 12px;
  background: linear-gradient(90deg, #f2f3f5 25%, #e7e9ec 37%, #f2f3f5 63%);
  background-size: 400% 100%;
  border-radius: 6px;
  animation: shimmer 1.4s ease infinite;
}

.w40 {
  width: 40%;
}

.w80 {
  width: 80%;
}

@keyframes shimmer {
  0% {
    background-position: 100% 0;
  }
  100% {
    background-position: 0 0;
  }
}

.days {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 14px 12px 0;
}

.day-card {
  padding: 16px 14px 6px;
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 6px 18px rgba(25, 137, 250, 0.06);
}

.day-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 12px;
  border-bottom: 1px dashed #ebedf0;
}

.day-no {
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 700;
  color: #1989fa;
  background: rgba(25, 137, 250, 0.1);
  border-radius: 8px;
}

.day-theme {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #323233;
}

.timeline {
  padding: 6px 0 0;
  margin: 0;
  list-style: none;
}

.timeline-item {
  position: relative;
  display: flex;
  gap: 12px;
  padding: 12px 0 12px 2px;
}

.timeline-item:not(:last-child)::before {
  position: absolute;
  top: 38px;
  bottom: -2px;
  left: 15px;
  width: 2px;
  content: '';
  background: #f0f1f3;
}

.dot {
  display: flex;
  flex: 0 0 32px;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  font-size: 16px;
  color: #646566;
  background: #f2f3f5;
  border-radius: 50%;
}

.item-body {
  flex: 1;
  min-width: 0;
}

.item-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.item-time {
  font-size: 12px;
  color: #969799;
}

.item-tag {
  padding: 1px 8px;
  font-size: 11px;
  color: #646566;
  background: #f2f3f5;
  border-radius: 999px;
}

.item-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.45;
  color: #323233;
}

.item-desc {
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 1.6;
  color: #646566;
}

.type-meal .dot,
.type-meal .item-tag {
  color: #ff7d3d;
  background: #fff3ec;
}

.type-stay .dot,
.type-stay .item-tag {
  color: #7d5fff;
  background: #f0edff;
}

.type-fun .dot,
.type-fun .item-tag {
  color: #f0506e;
  background: #ffeef2;
}

.type-sight .dot,
.type-sight .item-tag {
  color: #1989fa;
  background: rgba(25, 137, 250, 0.1);
}

.type-traffic .dot,
.type-traffic .item-tag {
  color: #07c160;
  background: #eafaf1;
}

.actions {
  padding: 6px 4px 24px;
}

.text-card {
  padding: 16px;
  margin: 14px 12px;
  background: #fff;
  border-radius: 16px;
}

.plan-text {
  margin: 0;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.8;
  color: #323233;
  word-break: break-word;
  white-space: pre-wrap;
}
</style>