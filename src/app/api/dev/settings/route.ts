import { getSettings, updateSettings, type ServerSettings } from '@/server/network'

// Demo controls: no latency, never "down", never shown in the network panel.
export function GET() {
  return Response.json(getSettings())
}

export async function PUT(request: Request) {
  const patch = (await request.json().catch(() => ({}))) as Partial<ServerSettings>
  return Response.json(updateSettings(patch))
}
