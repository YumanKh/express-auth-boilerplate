import crypto from 'crypto'

export const generateDeviceId = () => {
  return crypto.randomBytes(16).toString('hex')
}