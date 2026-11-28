import vue from "@vitejs/plugin-vue";
import Components from "unplugin-vue-components/vite";
import { VantResolver } from "@vant/auto-import-resolver";
import { defineConfig, loadEnv } from "vite";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [
      vue(),
      Components({
        resolvers: [VantResolver()],
      }),
    ],
    server: {
      host: "0.0.0.0", // 等价于 --host
      strictPort: true, // 端口被占用就直接报错，不要自动换端口
      proxy: {
        "/api": {
          target: env.PROXY_TARGET || "http://localhost:8000",
          changeOrigin: true,
          // 后端接口自身带有 /api 前缀时保持默认；
          // 若后端没有 /api 前缀，取消下面这行注释
          // rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  };
});
