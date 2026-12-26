import { withNetwork } from '@/server/respond'
import { getStats } from '@/server/store'

export const GET = withNetwork(() => Response.json(getStats()))
