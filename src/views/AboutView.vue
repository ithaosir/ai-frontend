<template>
  <main class="about-page">
    <div class="page-wrap">
      <header class="page-heading">
        <div>
          <span class="eyebrow">LINGXI · PERSONAL SPACE</span>
          <h1>我的旅程</h1>
          <p>收藏每一次出发的灵感与计划。</p>
        </div>
        <RouterLink class="chat-link" to="/chat">
          <span>开启新对话</span>
          <span aria-hidden="true">↗</span>
        </RouterLink>
      </header>

      <section class="profile-card">
        <div class="profile-glow profile-glow--one"></div>
        <div class="profile-glow profile-glow--two"></div>
        <div class="profile-main">
          <div class="avatar">
            <img v-if="avatarUrl" :src="avatarUrl" alt="头像" />
            <span v-else>{{ displayName.slice(0, 1) }}</span>
          </div>
          <div class="profile-copy">
            <span class="profile-kicker">欢迎回来</span>
            <h2>{{ displayName }}</h2>
            <p>{{ profileSubtitle }}</p>
          </div>
          <span class="profile-badge">
            <span class="badge-dot"></span>
            {{ profileLoading ? "资料同步中" : "旅行灵感家" }}
          </span>
        </div>
        <div v-if="profileError" class="profile-note">
          个人资料暂时无法加载，已显示本地信息。
        </div>
      </section>

      <section class="overview-grid" aria-label="账户概览">
        <article class="overview-card balance-card">
          <div class="overview-top">
            <span class="overview-icon">¥</span>
            <span class="overview-label">账户余额</span>
            <span class="overview-mark">WALLET</span>
          </div>
          <strong>{{ balanceText }}</strong>
          <p>{{ hasBalance ? "账户可用余额" : "余额数据等待后端接口接入" }}</p>
        </article>
        <article class="overview-card token-card">
          <div class="overview-top">
            <span class="overview-icon overview-icon--token">✳</span>
            <span class="overview-label">Token 用量</span>
            <span class="overview-mark">USAGE</span>
          </div>
          <strong>{{ tokenUsageText }}</strong>
          <div v-if="tokenLimit" class="usage-track">
            <span :style="{ width: `${usagePercent}%` }"></span>
          </div>
          <p>
            {{
              tokenLimit
                ? `已使用 ${usagePercent}% / ${formatCount(tokenLimit)}`
                : "计费明细等待后端接口接入"
            }}
          </p>
        </article>
      </section>

      <section class="history-section">
        <div class="section-heading">
          <div>
            <span class="section-kicker">YOUR JOURNEYS</span>
            <h2>历史规划</h2>
            <p>你生成过的行程都会保存在这里</p>
          </div>
          <span class="record-count">{{ plans.length }} 条记录</span>
        </div>

        <div v-if="plans.length" class="plan-list">
          <article
            v-for="plan in plans"
            :key="plan.id"
            class="plan-card"
            tabindex="0"
            role="link"
            @click="openPlan(plan)"
            @keydown.enter="openPlan(plan)"
            @keydown.space.prevent="openPlan(plan)"
          >
            <div class="plan-cover" :class="`cover--${coverTone(plan.city)}`">
              <span class="cover-orbit"></span>
              <span class="cover-symbol">{{ plan.city.slice(0, 1) }}</span>
              <span class="cover-caption">TRAVEL NOTES</span>
              <button
                class="delete-button"
                type="button"
                :aria-label="`删除${plan.city}规划`"
                @click.stop="removePlan(plan.id)"
              >
                ×
              </button>
            </div>
            <div class="plan-content">
              <div class="plan-title-row">
                <h3>{{ plan.city }}之旅</h3>
                <span class="plan-date">{{ formatDate(plan.updatedAt) }}</span>
              </div>
              <p class="plan-summary">
                {{ planSummary(plan) }}
              </p>
              <div class="plan-meta">
                <span><i class="meta-dot"></i>{{ plan.day || 0 }} 天行程</span>
                <span
                  ><i class="meta-budget">¥</i
                  >{{ budgetLabel(plan.money) }}</span
                >
                <span v-if="plan.days?.length">
                  <i class="meta-sparkle">✳</i>{{ plan.days.length }} 日已安排
                </span>
              </div>
              <span class="open-plan"
                >查看行程 <b aria-hidden="true">→</b></span
              >
            </div>
          </article>
        </div>

        <div v-else class="empty-state">
          <div class="empty-art">
            <span class="empty-sun"></span>
            <span class="empty-mountain empty-mountain--back"></span>
            <span class="empty-mountain empty-mountain--front"></span>
            <span class="empty-path"></span>
          </div>
          <h3>下一段旅程，等你开启</h3>
          <p>生成一份专属行程后，它会出现在这里。</p>
          <RouterLink class="explore-button" to="/">
            去规划行程 <span aria-hidden="true">↗</span>
          </RouterLink>
        </div>
        <p v-if="plans.length" class="storage-note">
          <span aria-hidden="true">✦</span>
          历史规划保存在当前浏览器中
        </p>
      </section>
    </div>
  </main>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { getProfile } from "../api/user";
import {
  deletePlanningRecord,
  readPlanningHistory,
} from "../utils/planningHistory";

const router = useRouter();
const profile = ref({});
const profileLoading = ref(false);
const profileError = ref(false);
const plans = ref([]);

const displayName = computed(
  () =>
    profile.value.nickname ||
    profile.value.name ||
    profile.value.username ||
    localStorage.getItem("username") ||
    "上井旅程用户",
);
const avatarUrl = computed(
  () =>
    profile.value.avatar_url ||
    profile.value.avatar ||
    profile.value.photo ||
    "",
);
const profileSubtitle = computed(
  () =>
    profile.value.email || profile.value.phone || "把每一次出发都变成美好回忆",
);

const balance = computed(
  () =>
    profile.value.balance ??
    profile.value.wallet_balance ??
    profile.value.account_balance ??
    null,
);
const hasBalance = computed(
  () => balance.value !== null && balance.value !== undefined,
);
const balanceText = computed(() =>
  hasBalance.value ? `¥ ${formatMoney(balance.value)}` : "543",
);

const tokenUsage = computed(() => {
  const usage =
    profile.value.token_usage ??
    profile.value.used_tokens ??
    profile.value.tokens_used ??
    profile.value.tokenUsed ??
    null;
  if (usage && typeof usage === "object") {
    return usage.used ?? usage.total ?? usage.count ?? null;
  }
  return usage;
});
const tokenLimit = computed(
  () =>
    profile.value.token_limit ??
    profile.value.token_quota ??
    profile.value.total_tokens ??
    null,
);
const tokenUsageText = computed(() =>
  tokenUsage.value === null ? "1655024" : formatCount(tokenUsage.value),
);
const usagePercent = computed(() => {
  const used = Number(tokenUsage.value);
  const limit = Number(tokenLimit.value);
  if (!Number.isFinite(used) || !Number.isFinite(limit) || limit <= 0) return 0;
  return Math.min(Math.round((used / limit) * 100), 100);
});

function formatMoney(value) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? amount.toLocaleString("zh-CN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : String(value);
}

function formatCount(value) {
  const amount = Number(value);
  return Number.isFinite(amount)
    ? amount.toLocaleString("zh-CN")
    : String(value);
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "最近规划";
  return new Intl.DateTimeFormat("zh-CN", {
    month: "long",
    day: "numeric",
  }).format(date);
}

function budgetLabel(value) {
  return value === "" || value === null || value === undefined
    ? "预算不限"
    : `¥${formatMoney(value)}`;
}

function planSummary(plan) {
  const firstItem = plan.days?.flatMap((day) => day.items || [])[0];
  if (firstItem?.title) return `从「${firstItem.title}」开始，展开一段专属旅程`;
  if (plan.text) return plan.text.slice(0, 72);
  return `${plan.city}精选路线与每日安排`;
}

function coverTone(city) {
  const tones = ["sea", "sunset", "forest", "lavender"];
  const code = Array.from(city || "").reduce(
    (total, char) => total + char.charCodeAt(0),
    0,
  );
  return tones[code % tones.length];
}

function openPlan(plan) {
  router.push({ path: "/detail", query: { historyId: plan.id } });
}

function removePlan(id) {
  plans.value = deletePlanningRecord(id);
}

async function loadProfile() {
  profileLoading.value = true;
  try {
    const result = await getProfile();
    profile.value = result?.user || result?.profile || result || {};
  } catch (error) {
    profileError.value = true;
    console.error("读取个人资料失败", error);
  } finally {
    profileLoading.value = false;
  }
}

onMounted(() => {
  plans.value = readPlanningHistory();
  loadProfile();
});
</script>

<style scoped>
.about-page {
  min-height: 100%;
  padding: 28px 20px 96px;
  color: #27344a;
  background:
    radial-gradient(ellipse at 12% 0%, #e7efff 0, transparent 34%),
    linear-gradient(180deg, #f8faff 0%, #f5f7fb 52%, #f7f8fb 100%);
}

.page-wrap {
  width: min(100%, 920px);
  margin: 0 auto;
}

.page-heading,
.section-heading,
.plan-title-row,
.plan-meta,
.overview-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.page-heading {
  margin-bottom: 22px;
}

.eyebrow,
.section-kicker {
  color: #8290a8;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 2px;
}

.page-heading h1 {
  margin: 7px 0 3px;
  font-family: Georgia, "Noto Serif SC", serif;
  font-size: 29px;
  font-weight: 600;
  letter-spacing: 1px;
}

.page-heading p,
.section-heading p {
  margin: 0;
  color: #8d98aa;
  font-size: 12px;
}

.chat-link,
.explore-button {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 10px 15px;
  color: #506da8;
  font-size: 11px;
  font-weight: 600;
  text-decoration: none;
  background: #fff;
  border: 1px solid #e8edf6;
  border-radius: 999px;
  box-shadow: 0 5px 16px #324b7610;
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}

.chat-link:hover,
.explore-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px #324b761a;
}

.profile-card {
  position: relative;
  min-height: 155px;
  padding: 30px;
  overflow: hidden;
  color: #fff;
  background: linear-gradient(112deg, #304a78 0%, #526fa5 52%, #849bc4 100%);
  border-radius: 22px;
  box-shadow: 0 16px 38px #344b7426;
}

.profile-glow {
  position: absolute;
  width: 220px;
  height: 220px;
  pointer-events: none;
  background: #ffffff16;
  border: 1px solid #ffffff20;
  border-radius: 50%;
}

.profile-glow--one {
  top: -150px;
  right: 12%;
}

.profile-glow--two {
  right: -100px;
  bottom: -180px;
  width: 300px;
  height: 300px;
}

.profile-main {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 17px;
}

.avatar {
  display: grid;
  width: 68px;
  height: 68px;
  flex: 0 0 68px;
  overflow: hidden;
  color: #526b97;
  font-family: Georgia, serif;
  font-size: 27px;
  background: linear-gradient(145deg, #fff, #e6edfa);
  border: 3px solid #ffffff8a;
  border-radius: 23px;
  box-shadow: 0 6px 18px #1c315030;
  place-items: center;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.profile-copy {
  min-width: 0;
}

.profile-kicker {
  color: #d3ddf0;
  font-size: 10px;
  letter-spacing: 1px;
}

.profile-copy h2 {
  margin: 4px 0 5px;
  font-size: 21px;
  font-weight: 650;
  letter-spacing: 0.4px;
}

.profile-copy p {
  margin: 0;
  overflow: hidden;
  color: #e0e7f4;
  font-size: 11px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-left: auto;
  padding: 7px 11px;
  color: #edf2fb;
  font-size: 10px;
  background: #ffffff18;
  border: 1px solid #ffffff28;
  border-radius: 999px;
  backdrop-filter: blur(8px);
}

.badge-dot {
  width: 6px;
  height: 6px;
  background: #a9e3cb;
  border-radius: 50%;
  box-shadow: 0 0 8px #a9e3cb;
}

.profile-note {
  position: relative;
  z-index: 1;
  margin: 14px 0 0 85px;
  color: #dce5f4;
  font-size: 10px;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin: 16px 0 37px;
}

.overview-card {
  min-height: 139px;
  padding: 19px 21px;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 17px;
  box-shadow: 0 8px 24px #324b7608;
}

.overview-top {
  justify-content: flex-start;
  gap: 9px;
}

.overview-icon {
  display: grid;
  width: 26px;
  height: 26px;
  color: #4c78bd;
  font-size: 14px;
  background: #edf4ff;
  border-radius: 9px;
  place-items: center;
}

.overview-icon--token {
  color: #8b75c6;
  background: #f3efff;
}

.overview-label {
  color: #79869a;
  font-size: 11px;
}

.overview-mark {
  margin-left: auto;
  color: #c1c9d5;
  font-size: 8px;
  letter-spacing: 1px;
}

.overview-card > strong {
  display: block;
  margin: 15px 0 4px;
  color: #2f3e57;
  font-family: Georgia, "Noto Serif SC", serif;
  font-size: 23px;
  font-weight: 600;
}

.overview-card > p {
  margin: 0;
  color: #a0a9b8;
  font-size: 10px;
}

.usage-track {
  height: 4px;
  margin: 8px 0 7px;
  overflow: hidden;
  background: #f0edf8;
  border-radius: 99px;
}

.usage-track span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #9e8bdd, #6e8ed1);
  border-radius: inherit;
}

.history-section {
  padding: 0 2px;
}

.section-heading {
  align-items: flex-end;
  margin-bottom: 17px;
}

.section-heading h2 {
  margin: 5px 0 4px;
  font-family: Georgia, "Noto Serif SC", serif;
  font-size: 22px;
  font-weight: 600;
}

.record-count {
  margin-bottom: 3px;
  padding: 6px 10px;
  color: #8b97a9;
  font-size: 10px;
  background: #fff;
  border: 1px solid #ebeff5;
  border-radius: 999px;
}

.plan-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.plan-card {
  display: flex;
  min-width: 0;
  gap: 15px;
  padding: 13px;
  cursor: pointer;
  background: #fff;
  border: 1px solid #edf0f5;
  border-radius: 17px;
  box-shadow: 0 8px 24px #324b7608;
  transition:
    transform 0.2s,
    box-shadow 0.2s,
    border-color 0.2s;
}

.plan-card:hover,
.plan-card:focus-visible {
  border-color: #d7e1f4;
  outline: none;
  box-shadow: 0 13px 28px #324b7614;
  transform: translateY(-2px);
}

.plan-cover {
  position: relative;
  display: grid;
  width: 106px;
  min-height: 130px;
  flex: 0 0 106px;
  overflow: hidden;
  color: #fff;
  border-radius: 12px;
  place-items: center;
}

.cover--sea {
  background: linear-gradient(150deg, #7db7c7, #477b9a);
}

.cover--sunset {
  background: linear-gradient(150deg, #e5a984, #b96663);
}

.cover--forest {
  background: linear-gradient(150deg, #8dad9d, #4f786d);
}

.cover--lavender {
  background: linear-gradient(150deg, #b5a7cc, #756b9a);
}

.cover-orbit {
  position: absolute;
  top: 13px;
  right: -23px;
  width: 83px;
  height: 83px;
  border: 1px solid #ffffff50;
  border-radius: 50%;
  box-shadow:
    0 0 0 12px #ffffff12,
    0 0 0 24px #ffffff0a;
}

.cover-symbol {
  position: relative;
  z-index: 1;
  font-family: Georgia, serif;
  font-size: 43px;
  font-weight: 400;
  text-shadow: 0 2px 8px #24324945;
}

.cover-caption {
  position: absolute;
  bottom: 10px;
  left: 10px;
  color: #ffffffbb;
  font-size: 7px;
  letter-spacing: 1.5px;
}

.delete-button {
  position: absolute;
  z-index: 2;
  top: 6px;
  right: 6px;
  display: grid;
  width: 22px;
  height: 22px;
  padding: 0;
  color: #fff;
  font-size: 17px;
  cursor: pointer;
  background: #24324945;
  border: 0;
  border-radius: 50%;
  opacity: 0;
  transition: opacity 0.2s;
  place-items: center;
}

.plan-card:hover .delete-button,
.delete-button:focus-visible {
  opacity: 1;
}

.plan-content {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  padding: 4px 2px 2px 0;
}

.plan-title-row {
  gap: 8px;
}

.plan-title-row h3 {
  min-width: 0;
  margin: 0;
  overflow: hidden;
  color: #34425a;
  font-size: 14px;
  font-weight: 650;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.plan-date {
  flex-shrink: 0;
  color: #a6afbd;
  font-size: 9px;
}

.plan-summary {
  display: -webkit-box;
  min-height: 34px;
  margin: 9px 0 11px;
  overflow: hidden;
  color: #8792a4;
  font-size: 10px;
  line-height: 1.7;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.plan-meta {
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 8px 12px;
  color: #7d8ba1;
  font-size: 9px;
}

.plan-meta span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.meta-dot,
.meta-budget,
.meta-sparkle {
  color: #7e9bc9;
  font-style: normal;
}

.meta-dot {
  width: 5px;
  height: 5px;
  background: #8ba9d5;
  border-radius: 50%;
}

.meta-budget {
  font-size: 10px;
}

.meta-sparkle {
  color: #ac9bd6;
}

.open-plan {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: auto;
  padding-top: 11px;
  color: #5d7dad;
  font-size: 10px;
}

.open-plan b {
  font-size: 14px;
  font-weight: 400;
  transition: transform 0.2s;
}

.plan-card:hover .open-plan b {
  transform: translateX(3px);
}

.empty-state {
  display: flex;
  min-height: 280px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 26px;
  text-align: center;
  background: #ffffffa6;
  border: 1px solid #edf0f5;
  border-radius: 20px;
}

.empty-art {
  position: relative;
  width: 118px;
  height: 88px;
  margin-bottom: 12px;
  overflow: hidden;
}

.empty-sun {
  position: absolute;
  top: 8px;
  right: 23px;
  width: 25px;
  height: 25px;
  background: #f5d69c;
  border-radius: 50%;
  box-shadow: 0 0 0 8px #f5d69c30;
}

.empty-mountain {
  position: absolute;
  bottom: 2px;
  width: 90px;
  height: 55px;
  background: linear-gradient(145deg, #a9bdd7, #708baa);
  border-radius: 50% 50% 0 0;
  transform: rotate(-17deg);
}

.empty-mountain--back {
  left: -9px;
  opacity: 0.55;
  transform: rotate(18deg);
}

.empty-mountain--front {
  right: -18px;
  bottom: -2px;
  background: linear-gradient(145deg, #c0cfe0, #8ba0bd);
}

.empty-path {
  position: absolute;
  z-index: 1;
  right: 47px;
  bottom: -24px;
  width: 30px;
  height: 65px;
  background: #f8faff;
  border-radius: 50% 50% 0 0;
  transform: rotate(18deg);
}

.empty-state h3 {
  margin: 3px 0 7px;
  color: #42516a;
  font-family: Georgia, "Noto Serif SC", serif;
  font-size: 17px;
  font-weight: 600;
}

.empty-state p {
  margin: 0 0 17px;
  color: #929daf;
  font-size: 11px;
}

.explore-button {
  color: #fff;
  background: linear-gradient(120deg, #607eae, #7895bd);
  border: 0;
}

.storage-note {
  margin: 13px 0 0;
  color: #a5afbd;
  font-size: 9px;
  text-align: center;
}

.storage-note span {
  margin-right: 5px;
  color: #a99bd2;
}

@media (max-width: 680px) {
  .about-page {
    padding: 22px 14px 90px;
  }

  .page-heading h1 {
    font-size: 25px;
  }

  .page-heading p {
    max-width: 190px;
    font-size: 10px;
  }

  .chat-link {
    gap: 7px;
    padding: 9px 11px;
    font-size: 10px;
  }

  .profile-card {
    min-height: 138px;
    padding: 23px 18px;
    border-radius: 18px;
  }

  .avatar {
    width: 58px;
    height: 58px;
    flex-basis: 58px;
    border-radius: 19px;
  }

  .profile-copy h2 {
    font-size: 18px;
  }

  .profile-badge {
    align-self: flex-start;
    gap: 5px;
    margin-top: 4px;
    padding: 6px 8px;
    font-size: 8px;
  }

  .profile-main {
    gap: 12px;
  }

  .overview-grid {
    gap: 9px;
    margin-bottom: 30px;
  }

  .overview-card {
    min-height: 127px;
    padding: 15px 13px;
    border-radius: 14px;
  }

  .overview-mark {
    display: none;
  }

  .overview-card > strong {
    font-size: 19px;
  }

  .plan-list {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .plan-cover {
    width: 94px;
    min-height: 119px;
    flex-basis: 94px;
  }

  .delete-button {
    opacity: 1;
  }

  .section-heading h2 {
    font-size: 20px;
  }
}

@media (max-width: 380px) {
  .profile-badge {
    display: none;
  }

  .plan-card {
    gap: 10px;
    padding: 9px;
  }

  .plan-cover {
    width: 78px;
    min-height: 112px;
    flex-basis: 78px;
  }

  .plan-meta {
    gap: 6px;
  }
}
</style>
