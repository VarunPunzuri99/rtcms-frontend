import api from "./api";

export const templateService = {
  getAll: async () => {
    const response = await api.get("/templates/");
    return response.data;
  },
  create: async (data: any) => {
    const response = await api.post("/templates/", data);
    return response.data;
  },
  update: async (id: number, data: any) => {
    const response = await api.put(`/templates/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    const response = await api.delete(`/templates/${id}`);
    return response.data;
  }
};
