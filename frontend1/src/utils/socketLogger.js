const isDev = import.meta.env.DEV;

export const socketLog = (label, ...args) => {
    if (!isDev) return;
    console.log(`[Socket] ${label}`, ...args);
};
