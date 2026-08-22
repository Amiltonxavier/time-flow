import { useEffect } from 'react'
import { create } from 'zustand'

interface PageTitleState {
  title: string
  setTitle: (title: string) => void
}

const usePageTitleStore = create<PageTitleState>((set) => ({
  title: '',
  setTitle: (title) => set({ title })
}))

export function usePageTitle(title: string): void {
  const setTitle = usePageTitleStore((s) => s.setTitle)
  useEffect(() => {
    setTitle(title)
    document.title = `${title} · TimeFlow`
    return () => setTitle('')
  }, [title, setTitle])
}

export function useCurrentPageTitle(): string {
  return usePageTitleStore((s) => s.title)
}