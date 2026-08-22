import { api, buildQuery } from '@/core/http/api-client'
import type { AvailabilityResult, NextAvailabilityResult } from '../-types'



class AvailabilityServices {
    private readonly baseUrl = '/availability'

    async getAvailability(params: {
        calendarId?: string
        from?: string
        to?: string
    }): Promise<{
        data: AvailabilityResult
    }> {
        return api.get<AvailabilityResult>(
            `${this.baseUrl}${buildQuery({
                calendarId: params.calendarId,
                from: params.from,
                to: params.to
            })}`
        )
    }

    async getNextAvailability(params: {
        calendarId?: string
        from?: string
    }): Promise<{
        data: NextAvailabilityResult
    }> {
        return api.get<NextAvailabilityResult>(
            `${this.baseUrl}/next${buildQuery({
                calendarId: params.calendarId,
                from: params.from
            })}`
        )
    }
}

export const availabilityService =
    new AvailabilityServices()