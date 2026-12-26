import { DEFAULT_SETTINGS, updateSettings } from '@/server/network'
import { resetOrders } from '@/server/store'

export function POST() {
  resetOrders()
  return Response.json(updateSettings(DEFAULT_SETTINGS))
}
