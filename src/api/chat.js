import { http } from "../utils/request";

export function logout() {
  return http.post("/logout");
}

export function getProfile() {
  return http.get("/user/profile");
}
