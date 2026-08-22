import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/core/query/query-keys'
import { availabilityService } from '../-service/availability.service'

export function useAvailability(params: {
  calendarId?: string
  from?: string
  to?: string
}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.availability(params),
    queryFn: async () => {
      const { data } = await availabilityService.getAvailability(params)
      return data
    },
    enabled: enabled && Boolean(params.calendarId && params.from && params.to)
  })
}

export function useNextAvailability(params: {
  calendarId?: string
  from?: string
}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.nextAvailability(params),
    queryFn: async () => {
      const { data } = await availabilityService.getNextAvailability(params)
      return data
    },
    enabled: enabled && Boolean(params.calendarId && params.from)
  })
}