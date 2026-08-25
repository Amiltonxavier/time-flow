import { useEffect, useState } from 'react'

/** Hora atual, atualizada a cada `intervalMs` (60s por omissão). Usa em indicadores de "agora". */
export function useCurrentTime(intervalMs = 60_000): Date {
    const [now, setNow] = useState(() => new Date())

    useEffect(() => {
        const id = setInterval(() => setNow(new Date()), intervalMs)
        return () => clearInterval(id)
    }, [intervalMs])

    return now
}