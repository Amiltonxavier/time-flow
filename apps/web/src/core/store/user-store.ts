import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Dados do utilizador autenticado.
 * O useUserStore é a única fonte de verdade destes dados.
 */
export interface AuthUser {
    id: string;
    name: string;
    email: string;
    organizationId: string;
    permissions: string[];
}

export type UserStore = {
    user: AuthUser | null;
    hasHydrated: boolean;
    setUser: (user: AuthUser) => void;
    updateUser: (partial: Partial<AuthUser>) => void;
    clearUser: () => void;
};

export const useUserStore = create<UserStore>()(
    persist(
        (set) => ({
            user: null,
            hasHydrated: false,

            setUser: (user) => set({ user }),

            updateUser: (partial) =>
                set((state) => ({ user: state.user ? { ...state.user, ...partial } : null })),

            clearUser: () => set({ user: null }),
        }),
        {
            name: "time_flow",
            partialize: (state) => ({
                user: state.user,
            }),
            onRehydrateStorage: () => () => {
                useUserStore.setState({ hasHydrated: true });
            },
        },
    ),
);
