import { createHash, randomBytes } from 'node:crypto'

/**
 * Refresh tokens são opacos (aleatórios), nunca transmitidos em claro de volta
 * e armazenados apenas como hash SHA-256.
 */
export class TokenService {
  generateRefreshToken(): string {
    return randomBytes(48).toString('hex')
  }

  hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex')
  }

  generateOpaqueToken(): string {
    return randomBytes(32).toString('hex')
  }
}

export const tokenService = new TokenService()