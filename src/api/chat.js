import { ApiError, handleUnauthorized, http } from "../utils/request";
import { useUserStore } from "../stores/user";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "/api";

export async function uploadChatFile(
  file,
  { username, description, signal } = {},
) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("username", username || "林同学");
  if (description) formData.append("description", description);

  const result = await http.post("/uploadfile", formData, { signal });
  if (!result?.filename) {
    throw new ApiError("上传成功，但服务端没有返回文件名", "UPLOAD_RESPONSE_INVALID");
  }

  return {
    filename: result.filename,
    content_type: result.content_type || file.type || "application/octet-stream",
    original_name: file.name,
    size: file.size,
  };
}

export async function sendChatStream(
  { message, history = [], attachments = [] },
  onToken,
  signal,
) {
  const headers = {
    Accept: "text/event-stream",
    "Content-Type": "application/json",
  };
  const { token } = useUserStore();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${apiBaseUrl.replace(/\/$/, "")}/chat/stream`, {
      method: "POST",
      headers,
      body: JSON.stringify({ message, history, attachments }),
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError("网络异常，请检查网络连接", "NETWORK_ERROR", error);
  }

  if (!response.ok) {
    const body = await response.text();
    let message = body;
    try {
      const errorData = JSON.parse(body);
      message = errorData.detail || errorData.message || errorData.msg || body;
    } catch {
      // Keep the response body as the error message when it isn't JSON.
    }

    if (response.status === 401) handleUnauthorized();
    throw new ApiError(
      message || `请求失败（${response.status}）`,
      response.status,
    );
  }

  if (!response.body) {
    throw new ApiError("浏览器不支持读取流式响应", "STREAM_UNSUPPORTED");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let completed = false;

  async function consumeEvent(event) {
    const dataLine = event
      .split(/\r?\n/)
      .find((line) => line.startsWith("data:"));
    if (!dataLine) return;

    const data = dataLine.slice(5).trimStart();
    if (data === "[DONE]") {
      completed = true;
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(data);
    } catch {
      throw new ApiError("流式响应格式错误", "STREAM_PARSE_ERROR");
    }

    if (typeof parsed.error === "string") {
      throw new ApiError(parsed.error, "STREAM_ERROR");
    }
    if (parsed.done) {
      completed = true;
      return;
    }

    const chunk = typeof parsed.text === "string" ? parsed.text : parsed.content;
    if (typeof chunk === "string") await onToken?.(chunk);
  }

  try {
    while (!completed) {
      const { value, done } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() || "";

      for (const event of events) {
        await consumeEvent(event);
        if (completed) break;
      }

      if (done) {
        if (buffer.trim()) await consumeEvent(buffer);
        break;
      }
    }
  } finally {
    reader.releaseLock();
  }

  if (!completed) {
    throw new ApiError("连接已结束，但模型未完成回答", "STREAM_INCOMPLETE");
  }
}

export function getProfile() {
  return http.get("/user/profile");
}
