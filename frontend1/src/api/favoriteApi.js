import api from "./axiosInstance";

// All routes are customerOnly
// getFavorites returns full populated Food objects
// checkFavorite returns { isFavorite: boolean }
// add/remove return { message }

export const favoriteApi = {
  getFavorites: () =>
    api.get("/favorites"),
  // → Food[] (fully populated)

  checkFavorite: (foodId) =>
    api.get(`/favorites/check/${foodId}`),
  // → { isFavorite: boolean }

  addFavorite: (foodId) =>
    api.post(`/favorites/${foodId}`),
  // → { message }

  removeFavorite: (foodId) =>
    api.delete(`/favorites/${foodId}`),
  // → { message }
};
