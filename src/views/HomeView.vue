<template>
  <div class="home">
    <van-nav-bar title="上井旅游助手" />
    <van-notice-bar
      left-icon="volume-o"
      text="基于AI智能经典介绍及行程规划系统。"
    />
    <div class="page-content">
      <div class="card card--form">
        <h3 class="card-title">规划你的旅程</h3>
        <div style="padding: 12px">
          <van-field
            v-model="formData.city"
            style="
              background-color: #f7f8fa;
              margin-top: 5px;
              border-radius: 8px;
            "
            readonly
            is-link
            label="目的地"
            placeholder="选择目的地"
            @click="openCityPicker"
          />
          <van-field
            v-model="formData.money"
            style="
              background-color: #f7f8fa;
              margin-top: 8px;
              border-radius: 8px;
            "
            type="number"
            label="预算（元）"
            placeholder="请输入预算"
          />
          <van-field
            v-model="formData.day"
            style="
              background-color: #f7f8fa;
              margin-top: 8px;
              border-radius: 8px;
            "
            type="digit"
            label="天数"
            placeholder="请输入天数"
          />
        </div>
        <div class="form-actions">
          <van-button class="start-btn" type="primary" round @click="start">
            开始规划
          </van-button>
        </div>
      </div>
      <div class="card">
        <h3 class="card-title">快捷入口</h3>
        <div class="quick-list">
          <div class="quick-item" @click="router.push('/chat')">
            <van-icon name="chat-o" size="26" />
            <span>AI 对话</span>
          </div>
          <div class="quick-item" @click="router.push('/about')">
            <van-icon name="user-o" size="26" />
            <span>我的旅程</span>
          </div>
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">热门的目的地</h3>
        <div class="city-list">
          <span
            v-for="city in hotCities"
            :key="city"
            class="city-item"
            :class="{ 'city-item--active': formData.city === city }"
            @click="selectCity(city)"
          >
            {{ city }}
          </span>
        </div>
      </div>
    </div>

    <van-popup v-model:show="showPicker" position="bottom" round>
      <van-picker
        v-model="pickerValue"
        :columns="cityOptions"
        title="选择目的地"
        @confirm="onCityConfirm"
        @cancel="showPicker = false"
      />
    </van-popup>
  </div>
</template>

<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { showToast } from "vant";

const router = useRouter();

const formData = reactive({
  city: "",
  money: "",
  day: "",
});
const cities = [
  "北京",
  "上海",
  "广州",
  "深圳",
  "成都",
  "杭州",
  "西安",
  "重庆",
  "三亚",
  "厦门",
  "南京",
  "武汉",
  "长沙",
  "青岛",
  "昆明",
  "天津",
  "苏州",
  "无锡",
  "宁波",
  "合肥",
  "福州",
  "泉州",
  "济南",
  "烟台",
  "威海",
  "郑州",
  "洛阳",
  "开封",
  "太原",
  "大同",
  "沈阳",
  "大连",
  "长春",
  "哈尔滨",
  "呼和浩特",
  "石家庄",
  "秦皇岛",
  "张家口",
  "保定",
  "南昌",
  "景德镇",
  "贵阳",
  "遵义",
  "丽江",
  "大理",
  "拉萨",
  "珠海",
  "汕头",
  "桂林",
  "北海",
];

const cityOptions = cities.map((city) => ({ text: city, value: city }));

const hotCities = [
  "北京",
  "上海",
  "成都",
  "杭州",
  "西安",
  "三亚",
  "重庆",
  "厦门",
];

const showPicker = ref(false);
const pickerValue = ref([]);

function openCityPicker() {
  pickerValue.value = [formData.city || cities[0]];
  showPicker.value = true;
}

function onCityConfirm({ selectedValues }) {
  formData.city = selectedValues[0];
  showPicker.value = false;
}

function selectCity(city) {
  formData.city = city;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function start() {
  if (!formData.city) {
    showToast("请选择目的地");
    return;
  }
  if (formData.money < 0) {
    showToast("预算不能小于0");
    return;
  }
  if (!formData.day) {
    showToast("请输入天数");
    return;
  }
  router.push({
    path: "/detail",
    query: { ...formData },
  });
}
</script>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  height: 100%;
  padding-bottom: 50px;
}
.page-content {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  padding: 12px;
  overflow-y: auto;
}

.card {
  display: flex;
  flex: 1 0 auto;
  flex-direction: column;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.card :deep(.van-cell) {
  background: transparent;
}

.card--form {
  flex: 0.2 0 auto;
}

.card :deep(.van-field__control)::placeholder {
  color: #c8c9cc;
}

.card-title {
  margin: 0;
  padding: 16px 16px 8px;
  font-size: 16px;
  font-weight: 600;
  color: #323233;
}

.form-actions {
  display: flex;
  justify-content: center;
  margin-top: 8px;
  padding: 0 16px 16px;
}

.start-btn {
  width: 100%;
  margin-top: 10px;
}

.quick-list {
  display: grid;
  flex: 1;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  padding: 4px 16px 16px;
}

.quick-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  color: #323233;
  cursor: pointer;
  background: #f7f8fa;
  border-radius: 12px;
}

.quick-item .van-icon {
  color: #1989fa;
}

.quick-item:active {
  background: #eef0f3;
}

.city-list {
  display: grid;
  flex: 1;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  align-content: space-evenly;
  padding: 4px 16px 16px;
}

.city-item {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px 0;
  font-size: 14px;
  color: #323233;
  cursor: pointer;
  background: #f7f8fa;
  border: 1px solid transparent;
  border-radius: 999px;
}

.city-item--active {
  color: #1989fa;
  background: rgba(25, 137, 250, 0.08);
  border-color: #1989fa;
}
</style>
