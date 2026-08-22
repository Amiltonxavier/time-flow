import Cookies from "js-cookie";

const TOKEN_KEY = "time_flow_token";

/**
 * Fonte única e exclusiva de persistência do accessToken.
 * Nenhuma store, hook ou contexto pode guardar o accessToken —
 * toda leitura/escrita/remoção passa por aqui.
 */
export const tokenCookie = {
    get() {
        return Cookies.get(TOKEN_KEY) ?? null;
    },

    set(token: string) {
        Cookies.set(TOKEN_KEY, token, {
            expires: 7,
            sameSite: "lax",
            secure: false,
        });
    },

    remove() {
        Cookies.remove(TOKEN_KEY);
    },
};
