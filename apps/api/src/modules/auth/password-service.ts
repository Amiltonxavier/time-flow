import { hash, verify } from '@node-rs/argon2'

const ARGON2_OPTIONS = {
  algorithm: 2 as const, // Argon2id
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1
}

export class PasswordService {
  async hash(password: string): Promise<string> {
    return hash(password, ARGON2_OPTIONS)
  }

  async verify(password: string, passwordHash: string): Promise<boolean> {
    try {
      return await verify(passwordHash, password, ARGON2_OPTIONS)
    } catch {
      return false
    }
  }
}

export const passwordService = new PasswordService()