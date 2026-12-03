export const TOKEN_REFRESHED_EVENT = "accessTokenRefreshed";

export const dispatchTokenRefreshed = (token) => {
    window.dispatchEvent(
        new CustomEvent(TOKEN_REFRESHED_EVENT, { detail: { token } })
    );
};
