import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/core/query/query-keys'
import { fetchMe } from '../-services/auth.service'

export function useMe(enabled = true) {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => {
      const { data } = await fetchMe()
      return data
    },
    enabled
  })
}