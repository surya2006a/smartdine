export const getSocketUrl = () => {
    if (import.meta.env.VITE_SOCKET_URL) {
        return import.meta.env.VITE_SOCKET_URL;
    }

    if (import.meta.env.DEV) {
        return window.location.origin;
    }

    const apiUrl = import.meta.env.VITE_API_BASE_URL || "/api";
    if (apiUrl.endsWith("/api")) {
        return apiUrl.slice(0, -4);
    }

    return apiUrl.replace(/\/api\/?$/, "");
};
