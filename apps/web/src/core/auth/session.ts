import { create } from "zustand";
import type { RoleKey } from "@timeflow/types";
import { decodeRoles, isTokenExpired } from "./jwt";
import { tokenCookie } from "./token-cookie";
import { refreshTokenCookie } from "./refresh-token-cookie";
import { useUserStore } from "../store/user-store";
import type { AuthUser } from "../store/user-store";
import { API_BASE, API_PREFIX } from "../config/env";

export const USER_STORAGE_KEY = "time_flow";

export type SessionStatus = "idle" | "authenticated" | "anonymous";

interface SessionState {
    status: SessionStatus;
    roles: RoleKey[];
}

/**
 * Orquestrador do fluxo de sessão/autenticação.
 *
 * Responsabilidades:
 *  - coordenar o ciclo de vida da sessão (bootstrap, login, refresh, logout);
 *  - manter o estado de sessão (status) e os papéis derivados do token.
 *
 * NÃO armazena o accessToken (persistência exclusiva do tokenCookie).
 * NÃO armazena o AuthUser (fonte de verdade exclusiva do useUserStore).
 */
export const useSession = create<SessionState>()(() => ({
    status: "idle",
    roles: [],
}));

/**
 * Estabelece a sessão autenticada: persiste os tokens nos respetivos
 * cookies, o utilizador no useUserStore e deriva os papéis do token.
 */
export function establishSession(
    accessToken: string,
    refreshToken: string | null,
    user: AuthUser,
): void {
    tokenCookie.set(accessToken);
    if (refreshToken) refreshTokenCookie.set(refreshToken);

    useUserStore.getState().setUser(user);
    useSession.setState({
        status: "authenticated",
        roles: decodeRoles(accessToken),
    });
}

/** Limpa toda a sessão local: tokens, utilizador e estado de sessão. */
export function terminateSession(): void {
    tokenCookie.remove();
    refreshTokenCookie.remove();
    useUserStore.getState().clearUser();
    useSession.setState({ status: "anonymous", roles: [] });
}

let refreshPromise: Promise<boolean> | null = null;

/**
 * Fila única de refresh — nunca corre mais do que um refresh em paralelo.
 * O novo accessToken é persistido apenas no tokenCookie; os dados do
 * utilizador permanecem intactos (dono exclusivo: useUserStore).
 */
export function refreshAccessToken(): Promise<boolean> {
    if (refreshPromise) return refreshPromise;
    refreshPromise = (async () => {
        const refreshToken = refreshTokenCookie.get();
        if (!refreshToken) return false;
        try {
            const response = await fetch(
                `${API_BASE}${API_PREFIX}/auth/refresh`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ refreshToken }),
                },
            );
            const json = (await response.json()) as {
                success: boolean;
                data?: {
                    accessToken?: string;
                    refreshToken?: string;
                    tokens?: { accessToken?: string; refreshToken?: string };
                };
            };
            const newAccess =
                json.data?.accessToken ?? json.data?.tokens?.accessToken;
            const newRefresh =
                json.data?.refreshToken ?? json.data?.tokens?.refreshToken;
            if (!response.ok || !json.success || !newAccess || !newRefresh) {
                refreshTokenCookie.remove();
                return false;
            }
            tokenCookie.set(newAccess);
            refreshTokenCookie.set(newRefresh);
            useSession.setState({
                status: "authenticated",
                roles: decodeRoles(newAccess),
            });
            return true;
        } catch {
            refreshTokenCookie.remove();
            return false;
        } finally {
            setTimeout(() => {
                refreshPromise = null;
            }, 0);
        }
    })();
    return refreshPromise;
}

/**
 * Restaura a sessão no arranque a partir do tokenCookie ou,
 * na sua ausência, renovando via refreshToken (cookie).
 */
/**
 * Garante que os dados do utilizador estão carregados no useUserStore.
 * Se a persistência local estiver vazia (ex.: localStorage limpo) mas a sessão
 * for válida, hidrata via GET /auth/me.
 */
export async function hydrateUser(): Promise<void> {
    if (useUserStore.getState().user) return;
    if (!tokenCookie.get()) return;
    try {
        const response = await fetch(`${API_BASE}${API_PREFIX}/auth/me`, {
            headers: { Authorization: `Bearer ${tokenCookie.get()}` },
        });
        const json = (await response.json()) as {
            success: boolean;
            data?: AuthUser;
        };
        if (response.ok && json.success && json.data) {
            useUserStore.getState().setUser(json.data);
        }
    } catch {
        // sem hidratação — a app continua; chamadas protegidas falharão naturalmente
    }
}

export async function bootstrapSession(): Promise<void> {
    if (useSession.getState().status === "authenticated") return;

    const accessToken = tokenCookie.get();
    if (accessToken && !isTokenExpired(accessToken)) {
        useSession.setState({
            status: "authenticated",
            roles: decodeRoles(accessToken),
        });
        await hydrateUser();
        return;
    }
    if (accessToken) tokenCookie.remove();

    if (!refreshTokenCookie.get()) {
        useSession.setState({ status: "anonymous", roles: [] });
        return;
    }

    const refreshed = await refreshAccessToken();
    if (!refreshed) {
        terminateSession();
        return;
    }
    await hydrateUser();
}

/**
 * Mantém a sessão sincronizada entre separadores (logout/revogação noutra aba).
 * Deteta a limpeza do utilizador persistido pelo useUserStore.
 */
export function registerCrossTabSessionSync(): void {
    window.addEventListener("storage", (event) => {
        if (event.key !== USER_STORAGE_KEY) return;

        let userCleared = !event.newValue;
        if (!userCleared) {
            try {
                const parsed = JSON.parse(event.newValue!) as {
                    state?: { user?: unknown };
                };
                userCleared = !parsed.state?.user;
            } catch {
                userCleared = false;
            }
        }

        if (
            userCleared &&
            useSession.getState().status === "authenticated" &&
            !window.location.pathname.startsWith("/login")
        ) {
            window.location.assign("/login?reason=session-expired");
        }
    });
}
