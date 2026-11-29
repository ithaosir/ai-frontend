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

    <div v-if="loading" class="state planning">
      <div class="planning-orb">
        <span class="planning-ring"></span>
        <span class="planning-core">✳</span>
      </div>
      <p class="planning-text">
        正在为你规划{{ fordata.city }} {{ fordata.day }} 天行程<span class="planning-dots"
          ><i>.</i><i>.</i><i>.</i></span
        >
      </p>
      <p class="planning-hint">AI 正在整理景点、美食与住宿安排</p>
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
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { showToast } from 'vant'
import { sendChatStream } from '../api/chat'
import {
  createPlanningRecordId,
  findPlanningRecord,
  savePlanningRecord,
} from '../utils/planningHistory'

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
const planningRecordId = ref('')
let activeController = null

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
      value.place_name ||
      value.location ||
      value.spot ||
      value.attraction ||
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
    const time =
      value.time ||
      value.period ||
      value.slot ||
      value.time_slot ||
      value.when ||
      fallbackLabel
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

const ITEM_KEYS = [
  'items',
  'schedule',
  'activities',
  'plans',
  'list',
  'events',
  'attractions',
  'places',
  '行程项目',
  '行程',
  '安排',
  '活动',
  '日程',
]

const DAY_KEYS = [
  'days',
  'dayPlans',
  'day_plans',
  'dailyPlans',
  'daily_plans',
  'itinerary',
  'itineraries',
  'dailyItinerary',
  'daily_itinerary',
  'plan',
  'travelPlan',
  'travel_plan',
  'schedule',
  '行程',
  '行程安排',
  '日程',
  '日程安排',
  '安排',
  '计划',
  '路线',
  '每日行程',
  '每日安排',
  '每日计划',
  '攻略',
]

function parseDayNo(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const match = value.match(/\d+/)
    if (match) return Number(match[0])
  }
  return null
}

function isDayKey(key) {
  return /^(day\s*\d+|d\d+|第?\s*\d+\s*天?)$/i.test(String(key).trim())
}

function isDayLike(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const keys = Object.keys(value)
  if (keys.some((key) => SLOT_META[key])) return true
  if (keys.some((key) => ITEM_KEYS.includes(key))) return true
  return ['day', 'dayNo', 'day_no', 'index', 'theme', 'title', 'name'].some(
    (key) => key in value,
  )
}

function collectItems(day) {
  const items = []
  const list = ITEM_KEYS.map((key) => day[key]).find((value) =>
    Array.isArray(value),
  )

  if (list) {
    list.forEach((entry) => {
      const item = toItem(
        entry,
        '',
        pickType(entry && typeof entry === 'object' ? entry.type : '', 'other'),
      )
      if (item) items.push(item)
    })
    return items
  }

  const slotSource = ITEM_KEYS.map((key) => day[key]).find(
    (value) =>
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      Object.keys(value).some((slot) => SLOT_META[slot]),
  )

  Object.entries(slotSource || day).forEach(([key, value]) => {
    const meta = SLOT_META[key]
    if (!meta) return
    const item = toItem(value, meta.label, meta.type)
    if (item) items.push(item)
  })

  return items
}

function normalizeDay(day, index) {
  if (typeof day === 'string') {
    const item = toItem(day, '', 'other')
    return { day: index + 1, theme: '', items: item ? [item] : [] }
  }

  if (!day || typeof day !== 'object') {
    return { day: index + 1, theme: '', items: [] }
  }

  const dayNo =
    parseDayNo(day.day ?? day.index ?? day.dayNo ?? day.day_no) || index + 1
  const theme =
    day.theme || day.title || day.name || day.subtitle || day.summary || ''

  return { day: dayNo, theme, items: collectItems(day) }
}

function normalizeDays(list) {
  return list
    .filter((day) => day != null)
    .map(normalizeDay)
    .filter((day) => day.items.length)
}

function extractDays(raw, depth = 0) {
  if (raw == null || depth > 6) return []

  if (typeof raw === 'string') {
    const parsed = extractJson(raw)
    return parsed && typeof parsed === 'object'
      ? extractDays(parsed, depth + 1)
      : []
  }

  if (typeof raw !== 'object') return []

  if (Array.isArray(raw)) return normalizeDays(raw)

  for (const key of DAY_KEYS) {
    if (key in raw) {
      const days = extractDays(raw[key], depth + 1)
      if (days.length) return days
    }
  }

  const entries = Object.entries(raw).filter(([, value]) => isDayLike(value))
  const keyedDays = entries.filter(([key]) => isDayKey(key))

  if (keyedDays.length) {
    return normalizeDays(
      keyedDays.map(([key, value]) => ({
        ...value,
        day: value.day ?? value.index ?? key,
      })),
    )
  }

  if (entries.length > 1) {
    return normalizeDays(
      entries.map(([key, value], index) => ({
        ...value,
        day: value.day ?? value.index ?? index + 1,
      })),
    )
  }

  for (const [, value] of Object.entries(raw)) {
    if (!value || (typeof value !== 'object' && typeof value !== 'string')) continue
    const days = extractDays(value, depth + 1)
    if (days.length) return days
  }

  if (isDayLike(raw)) {
    const single = normalizeDay(raw, 0)
    if (single.items.length) return [single]
  }

  return []
}

function normalizePlan(raw, depth = 0) {
  if (depth > 6) return { days: [], text: '' }
  if (raw == null) return { days: [], text: '' }

  if (typeof raw === 'string') {
    const text = raw.trim()
    if (!text) return { days: [], text: '' }

    const parsed = extractJson(text)
    if (parsed && typeof parsed === 'object') {
      const nested = normalizePlan(parsed, depth + 1)
      if (nested.days.length || nested.text) return nested
      return { days: [], text: '' }
    }

    if (/^\s*[\[{]/.test(text)) return { days: [], text: '' }
    return { days: [], text }
  }

  const days = extractDays(raw)
  if (days.length) return { days, text: '' }

  const contentKeys = [
    'content',
    'text',
    'answer',
    'result',
    'message',
    'reply',
    'guide',
    'summary',
    '行程',
    '攻略',
  ]
  for (const key of contentKeys) {
    const value = raw[key]
    if (typeof value !== 'string' || !value.trim()) continue
    const nested = normalizePlan(value, depth + 1)
    if (nested.days.length || nested.text) return nested
  }

  for (const value of Object.values(raw)) {
    if (!value || (typeof value !== 'object' && typeof value !== 'string')) continue
    const nested = normalizePlan(value, depth + 1)
    if (nested.days.length || nested.text) return nested
  }

  return { days: [], text: '' }
}

function buildPlanPrompt() {
  const { city, money, day } = fordata
  return [
    '你是一名资深旅行规划师，请根据下面的需求设计一份详细的旅行行程。',
    `目的地：${city}`,
    `天数：${day} 天`,
    money ? `总预算：约 ${money} 元人民币` : '预算：不限',
    '',
    '输出要求：',
    '1. 只输出一个 JSON 对象，不要输出解释文字，也不要使用 Markdown 代码块。',
    '2. JSON 结构固定为：{"days":[{"day":1,"theme":"当天主题","items":[{"time":"上午","type":"sight","title":"景点或活动名称","desc":"一句话实用建议"}]}]}。',
    '3. 每天安排 4-6 条行程，按时间顺序排列。',
    '4. type 只能取 meal（餐饮）、stay（住宿）、fun（娱乐）、sight（景点）、traffic（交通）之一。',
    '5. 结合预算合理分配餐饮、住宿、门票和交通，尽量给出具体地点名称。',
    '6. 所有文本使用简体中文。',
  ].join('\n')
}

function extractJson(text) {
  const cleaned = text.replace(/```(?:json)?/gi, '').trim()
  try {
    return JSON.parse(cleaned)
  } catch {
    // Fall through to brace matching when the model adds extra text.
  }

  const start = cleaned.indexOf('{')
  if (start < 0) return null

  let depth = 0
  let inString = false
  let escaped = false

  for (let index = start; index < cleaned.length; index += 1) {
    const char = cleaned[index]

    if (inString) {
      if (escaped) escaped = false
      else if (char === '\\') escaped = true
      else if (char === '"') inString = false
      continue
    }

    if (char === '"') inString = true
    else if (char === '{') depth += 1
    else if (char === '}') {
      depth -= 1
      if (depth === 0) {
        try {
          return JSON.parse(cleaned.slice(start, index + 1))
        } catch {
          return null
        }
      }
    }
  }

  return null
}

async function fetchPlan() {
  if (!fordata.city) {
    error.value = '缺少目的地信息，请返回首页重新规划'
    loading.value = false
    return
  }

  activeController?.abort()
  const controller = new AbortController()
  activeController = controller

  loading.value = true
  error.value = ''
  days.value = []
  planText.value = ''

  try {
    await sendChatStream(
      { message: buildPlanPrompt(), history: [] },
      (token) => {
        if (controller.signal.aborted) return
        planText.value += token
      },
      controller.signal,
    )

    const raw = extractJson(planText.value)
    const plan = normalizePlan(raw ?? planText.value)
    days.value = plan.days
    planText.value = plan.text

    if (!plan.days.length && !plan.text) {
      error.value = 'AI 返回的攻略无法解析，请重新生成'
    } else {
      const record = {
        id: planningRecordId.value || createPlanningRecordId(),
        city: fordata.city,
        money: fordata.money,
        day: fordata.day,
        days: plan.days,
        text: plan.text,
        updatedAt: new Date().toISOString(),
      }

      try {
        savePlanningRecord(record)
        planningRecordId.value = record.id
        router.replace({
          query: { ...route.query, historyId: record.id },
        })
      } catch (saveError) {
        console.error('保存历史规划失败', saveError)
        showToast('行程已生成，但保存历史记录失败')
      }
    }
  } catch (err) {
    if (controller.signal.aborted) return
    const message = err?.message || ''
    error.value = /^请求失败/.test(message)
      ? '攻略生成失败，请稍后重试'
      : message || '攻略生成失败，请稍后重试'
  } finally {
    if (activeController === controller) activeController = null
    loading.value = false
  }
}

onMounted(() => {
  const historyId = String(route.query.historyId ?? '')
  if (historyId) {
    const savedRecord = findPlanningRecord(historyId)
    if (savedRecord) {
      const savedPlan = normalizePlan(savedRecord)
      if (!savedPlan.days.length && !savedPlan.text) {
        error.value = '这条历史规划的数据格式无法识别，请重新生成'
        loading.value = false
        return
      }

      planningRecordId.value = savedRecord.id
      fordata.city = savedRecord.city
      fordata.money = savedRecord.money
      fordata.day = savedRecord.day
      days.value = savedPlan.days
      planText.value = savedPlan.text
      loading.value = false
      return
    }

    error.value = '这条历史规划不存在或已被移除'
    loading.value = false
    return
  }

  fordata.city = String(route.query.city ?? '')
  fordata.money = String(route.query.money ?? '')
  fordata.day = String(route.query.day ?? '')
  fetchPlan()
})

onBeforeUnmount(() => activeController?.abort())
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

.planning {
  padding-top: 64px;
}

.planning-orb {
  position: relative;
  display: grid;
  width: 76px;
  height: 76px;
  margin-bottom: 22px;
  place-items: center;
}

.planning-ring {
  position: absolute;
  inset: 0;
  border: 2px solid rgba(25, 137, 250, 0.18);
  border-top-color: #1989fa;
  border-radius: 50%;
  animation: planning-spin 1.1s linear infinite;
}

.planning-core {
  display: grid;
  width: 56px;
  height: 56px;
  font-size: 24px;
  color: #fff;
  background: linear-gradient(140deg, #1989fa, #6bd3ff);
  border-radius: 18px;
  box-shadow: 0 8px 20px rgba(25, 137, 250, 0.28);
  place-items: center;
  animation: planning-pulse 1.8s ease-in-out infinite;
}

.planning-text {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #323233;
}

.planning-dots i {
  font-style: normal;
  animation: planning-blink 1.2s infinite;
}

.planning-dots i:nth-child(2) {
  animation-delay: 0.2s;
}

.planning-dots i:nth-child(3) {
  animation-delay: 0.4s;
}

.planning-hint {
  margin: 8px 0 0;
  font-size: 12px;
  color: #969799;
}

@keyframes planning-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes planning-pulse {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.06);
  }
}

@keyframes planning-blink {
  0%,
  100% {
    opacity: 0.2;
  }
  50% {
    opacity: 1;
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