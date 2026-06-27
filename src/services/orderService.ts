import api from "@/lib/api";

export const getOrders = async () => {
  const response = await api.get("/sales/");
  return response.data;
};

export const createOrder = async (data: any) => {
  const response = await api.post("/sales/", data);
  return response.data;
};

export const updateOrder = async (id: number, data: any) => {
  const response = await api.put(`/sales/${id}`, data);
  return response.data;
};

export const deleteOrder = async (id: number) => {
  await api.delete(`/sales/${id}`);
};