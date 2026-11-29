<script setup>
import { RouterView, useRoute } from "vue-router";
import { ref } from "vue";
const active = ref(0);
const route = useRoute();
</script>

<template>
  <RouterView />
  <van-tabbar v-if="route.name !== 'chat'" v-model="active">
    <van-tabbar-item to="./" icon="home-o">首页</van-tabbar-item>
    <van-tabbar-item to="./chat" icon="search">对话</van-tabbar-item>
    <van-tabbar-item to="./about" icon="search">旅程</van-tabbar-item>
  </van-tabbar>
</template>

<style scoped></style>
