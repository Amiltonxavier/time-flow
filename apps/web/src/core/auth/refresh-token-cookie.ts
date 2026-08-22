import Cookies from "js-cookie";

const REFRESH_TOKEN_KEY = "tf_refresh_token";

/**
 * Fonte única de persistência do refreshToken.
 */
export const refreshTokenCookie = {
    get() {
        return Cookies.get(REFRESH_TOKEN_KEY) ?? null;
    },

    set(token: string) {
        Cookies.set(REFRESH_TOKEN_KEY, token, {
            sameSite: "lax",
            secure: import.meta.env.PROD,
            path: "/",
            expires: 7,
        });
    },

    remove() {
        Cookies.remove(REFRESH_TOKEN_KEY, { path: "/" });
    },
};
