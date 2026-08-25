import {
    format,
    formatDistanceToNow,
    formatISO,
    parseISO,
    isValid,
    parse,
    formatDistance,
    startOfWeek,
    addDays
} from "date-fns";
import { pt } from "date-fns/locale";

/** Altura em pixels de 1 hora na grelha semanal/diária. Mantém o valor que já usavas. */
export const HOUR_PX = 56

const MINUTES_IN_DAY = 24 * 60


/**
 * Helper utilitário para manipulação e formatação de datas (pt-PT)
 */
export const dateHelper = {
    /**
     * Formata uma data em formato curto
     * @example 16/06/2025
     */
    formatShort(date: Date | string): string {
        return format(getDate(date), "dd/MM/yyyy", { locale: pt });
    },

    getDate(date?: string | Date | null): Date | null {
        if (!date) return null;
        const d = typeof date === "string" ? new Date(date) : date;
        return isNaN(d.getTime()) ? null : d;
    },

    /**
     * Formata uma data em formato médio
     * @example 16 jun 2025
     */
    formatMedium(date: Date | string): string {
        return format(getDate(date), "dd MMM yyyy", { locale: pt });
    },

    /**
     * Formata uma data completa com hora
     * @example 16 de junho de 2025 às 14:00
     */
    formatFull(date: Date | string): string {
        return format(getDate(date), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", {
            locale: pt,
        });
    },

    /**
     * Formata uma data com um padrão personalizado
     */
    formatCustom(date: Date | string, pattern: string): string {
        return format(getDate(date), pattern, { locale: pt });
    },

    /**
     * Retorna o tempo decorrido desde a data até agora
     * @example há 3 dias
     */
    formatRelativeToNow(date: Date | string): string {
        return formatDistanceToNow(getDate(date), {
            addSuffix: true,
            locale: pt,
        });
    },

    /**
     * Retorna o tempo decorrido entre duas datas
     */
    formatRelative(from: Date | string, to: Date | string): string {
        return formatDistance(getDate(from), getDate(to), { locale: pt });
    },

    /**
     * Formata data e hora
     * @example 16/06/2025 14:30
     */
    formatDateTime(date: Date | string): string {
        return format(getDate(date), "dd/MM/yyyy HH:mm", {
            locale: pt,
        });
    },

    /**
     * Formata apenas a hora
     * @example 14:30
     */
    formatTime(date: Date | string): string {
        return format(getDate(date), "HH:mm", { locale: pt });
    },

    /**
     * Formata mês e ano
     * @example junho de 2025
     */
    formatMonthYear(date: Date | string): string {
        return format(getDate(date), "MMMM 'de' yyyy", { locale: pt });
    },

    /**
     * Converte para string ISO
     */
    toISO(date: Date | string): string {
        return formatISO(getDate(date));
    },

    /**
     * Converte string local (dd/MM/yyyy) para Date
     */
    fromLocalString(dateStr: string): Date {
        return parse(dateStr, "dd/MM/yyyy", new Date());
    },

    /**
     * Retorna a data atual + 7 dias
     */
    afterSevenDays(): Date {
        return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    },

    /**
     * Retorna a data atual
     */
    now(): Date {
        return new Date();
    },

    /**
     * Valida se a data é válida
     */
    isValid(date: Date | string): boolean {
        if (!date) return false;
        const parsed = typeof date === "string" ? parseISO(date) : date;
        return isValid(parsed);
    },

    /**
     * Compara duas datas
     * @returns -1 | 0 | 1
     */
    compare(date1: Date | string, date2: Date | string): number {
        const d1 = getDate(date1).getTime();
        const d2 = getDate(date2).getTime();

        if (d1 < d2) return -1;
        if (d1 > d2) return 1;
        return 0;
    },

    /**
     * Verifica se a data é hoje
     */
    isToday(date: Date | string): boolean {
        const today = new Date();
        const d = getDate(date);

        return (
            d.getDate() === today.getDate() &&
            d.getMonth() === today.getMonth() &&
            d.getFullYear() === today.getFullYear()
        );
    },

    /**
     * Verifica se a data é futura
     */
    isFuture(date: Date | string): boolean {
        return getDate(date) > new Date();
    },

    /**
     * Verifica se a data é passada
     */
    isPast(date: Date | string): boolean {
        return getDate(date) < new Date();
    },

    /**
     * Formata no padrão completo (com dia da semana)
     * @example segunda-feira, 23 de junho de 2026 às 14:30
     */
    formatToStandardDate(date: Date | string): string {
        return format(getDate(date), "PPPPp", { locale: pt });
    },

    /**
     * Formata para ISO date (yyyy-MM-dd)
     */
    formatToIsoDate(date: Date | string): string {
        return format(getDate(date), "yyyy-MM-dd", { locale: pt });
    },

    /**
     * Retorna o range de datas do mês atual
     */
    getCurrentMonthRange(): { from: string; to: string } {
        const today = new Date();
        const start = new Date(today.getFullYear(), today.getMonth(), 1);
        const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        return {
            from: format(start, "yyyy-MM-dd"),
            to: format(end, "yyyy-MM-dd"),
        };
    },

    /** Minutos decorridos desde a meia-noite para uma data. */
    minutesOfDay(date: Date): number {
        return date.getHours() * 60 + date.getMinutes()
    },

    /** Converte minutos (desde a meia-noite) na posição/altura em pixels na grelha. */
    minutesToPx(minutes: number): number {
        return minutes * (HOUR_PX / 60)
    },

    /** Converte um deslocamento vertical (px) dentro da grelha em minutos desde a meia-noite. */
    yToMinutes(y: number, containerHeight: number): number {
        const ratio = y / containerHeight
        return Math.min(Math.max(ratio * MINUTES_IN_DAY, 0), MINUTES_IN_DAY)
    },

    /** Horas usadas para desenhar as linhas horizontais da grelha (0 a 24). */
    hourLines(): number[] {
        return Array.from({ length: 25 }, (_, i) => i)
    },

    /** Os 7 dias da semana (segunda a domingo) que contêm `date`. */
    weekDays(date: Date): Date[] {
        const start = startOfWeek(date, { weekStartsOn: 1 })
        return Array.from({ length: 7 }, (_, i) => addDays(start, i))
    },

    /** Formata a hora de um ISO string (ex: "09:30"). */
    /*formatTime(iso: string): string {
        return format(new Date(iso), 'HH:mm')
    },*/

    /** Nome curto do dia da semana (ex: "seg"). */
    formatWeekdayShort(date: Date): string {
        return format(date, 'EEE', { locale: pt })
    },

    /** Dia do mês (ex: "25"). */
    formatDayNumber(date: Date): string {
        return format(date, 'd')
    }

};

/**
 * Normaliza Date | string para um objeto Date válido
 */
function getDate(date: Date | string): Date {
    if (!date) return new Date();

    const parsed = typeof date === "string" ? parseISO(date) : date;

    return isValid(parsed) ? parsed : new Date();
}