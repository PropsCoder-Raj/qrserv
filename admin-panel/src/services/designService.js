import api from './api';

const designService = {
  getByRestaurant: (restaurantId) => api.get(`/design/${restaurantId}`),
  save: (restaurantId, payload) => api.put(`/design/${restaurantId}`, payload),
  uploadAsset: (restaurantId, type, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/design/${restaurantId}/assets/${type}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  reset: (restaurantId) => api.post(`/design/${restaurantId}/reset`),
};

export default designService;
