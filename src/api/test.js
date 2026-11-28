import { http } from "../utils/request";

export function test(data) {
  return http.post("/test", data);
}

export function add(data) {
  return http.post("/add", data);
}

export function getProfile() {
  return http.get("/user/profile");
}
