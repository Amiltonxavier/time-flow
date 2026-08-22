import { jwtDecode } from "jwt-decode";
import type { RoleKey } from "@timeflow/types";
import { isValidRoleKey } from "./permissions";

export interface JwtPayload {
    sub?: string;
    userId?: string;
    organizationId?: string;
    email?: string;
    name?: string;
    roles?: string[];
    exp?: number;
}

export function decodeRoles(token: string): RoleKey[] {
    try {
        const payload = jwtDecode<JwtPayload>(token);
        return (payload.roles ?? []).filter(isValidRoleKey);
    } catch {
        return [];
    }
}

export function tokenExpiresIn(token: string): number | null {
    try {
        const payload = jwtDecode<JwtPayload>(token);
        return payload.exp ? payload.exp * 1000 - Date.now() : null;
    } catch {
        return null;
    }
}

export function isTokenExpired(token: string): boolean {
    try {
        const payload = jwtDecode<JwtPayload>(token);
        return payload.exp !== undefined && payload.exp * 1000 <= Date.now();
    } catch {
        return true;
    }
}
