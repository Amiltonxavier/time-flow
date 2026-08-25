import { useCallback, useEffect, useState } from 'react'

/**
 * Controla o estado de "painel expandido" (ex: calendário em ecrã inteiro).
 * Enquanto expandido: bloqueia o scroll do body e fecha com a tecla Esc.
 */
export function useExpandablePanel(initial = false) {
    const [isExpanded, setIsExpanded] = useState(initial)

    const toggle = useCallback(() => setIsExpanded((prev) => !prev), [])
    const expand = useCallback(() => setIsExpanded(true), [])
    const collapse = useCallback(() => setIsExpanded(false), [])

    useEffect(() => {
        if (!isExpanded) return

        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'

        function onKeyDown(e: KeyboardEvent) {
            if (e.key === 'Escape') setIsExpanded(false)
        }
        window.addEventListener('keydown', onKeyDown)

        return () => {
            document.body.style.overflow = previousOverflow
            window.removeEventListener('keydown', onKeyDown)
        }
    }, [isExpanded])

    return { isExpanded, toggle, expand, collapse }
}