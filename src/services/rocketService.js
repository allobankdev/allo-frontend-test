import axios from "axios";

const API_URL = "https://lldev.thespacedevs.com/2.2.0";

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
});

export const getRockets = async () => {
  const response = await api.get("/config/launcher/", {
    params: {
      manufacturer__name: "SpaceX",
      mode: "detailed",
      limit: 20,
    },
  });

  return response.data.results;
};

export const getRocketById = async (id) => {
  const response = await api.get(`/config/launcher/${id}/`);

  return response.data;
};