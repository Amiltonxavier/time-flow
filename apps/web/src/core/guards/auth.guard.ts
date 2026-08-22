import { useSession } from "@/core/auth/session";
import { redirect } from "@tanstack/react-router";

export function authGuard({ href }: { href: string }) {
    const { status } = useSession.getState();

    if (status !== "authenticated") {
        throw redirect({
            to: "/login",
            search: {
                redirect: href,
                reason: "session-expired",
            },
        });
    }
}