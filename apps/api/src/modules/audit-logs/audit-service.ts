import { auditRepository, type AuditRecordData } from './audit-repository.js'

export class AuditService {
  async record(data: AuditRecordData): Promise<void> {
    if (!data.organizationId) return
    await auditRepository.create(data)
  }
}

export const auditService = new AuditService()