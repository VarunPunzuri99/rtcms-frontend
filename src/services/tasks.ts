import api from "./api";

export const taskService = {
  getAll: async () => {
    const response = await api.get("/tasks/");
    return response.data;
  },
  getById: async (taskId: number) => {
    const response = await api.get(`/tasks/${taskId}`);
    return response.data;
  },
  getTransitions: async (taskId: number) => {
    const response = await api.get(`/tasks/${taskId}/transitions`);
    return response.data.allowed_statuses as string[];
  },
  updateStatus: async (taskId: number, status: string, rejectionReason?: string) => {
    let url = `/tasks/${taskId}/status?new_status=${status}`;
    if (rejectionReason) url += `&rejection_reason=${encodeURIComponent(rejectionReason)}`;
    const response = await api.patch(url);
    return response.data;
  },
  generate: async (templateId: number) => {
    const response = await api.post(`/tasks/generate/${templateId}`);
    return response.data;
  },
};

export function getApiErrorMessage(error: unknown): string {
  if (error && typeof error === "object" && "response" in error) {
    const detail = (error as { response?: { data?: { detail?: string } } }).response?.data?.detail;
    if (typeof detail === "string") return detail;
  }
  return "Something went wrong. Please try again.";
}
