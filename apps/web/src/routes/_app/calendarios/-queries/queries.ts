import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/core/query/query-keys'
import { availabilityService } from '../../disponibilidade/-service/availability.service'
import type { AvailabilityQuery } from '../../disponibilidade/-types'
import { calendarService } from '../-services/calendar.service'

export function useCalendars() {
  return useQuery({
    queryKey: queryKeys.calendars,
    queryFn: async () => {
      const { data } = await calendarService.getCalendars()
      return data
    },
    staleTime: 15_000
  })
}


export function useAvailability(query: AvailabilityQuery, enabled = true) {
  return useQuery({
    queryKey: queryKeys.availability(query),
    queryFn: async () => {
      const { data } = await availabilityService.getAvailability(query)
      return data
    },
    enabled
  })
}