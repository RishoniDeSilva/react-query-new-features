import { ServerDownError, simulateNetwork } from './network'

export function errorResponse(status: number, message: string) {
  return Response.json({ message }, { status })
}

/**
 * Wraps a data route: adds the simulated latency and outage, and lets a caller
 * force a status with the `x-simulate-status` header (the Error lab uses it).
 */
export function withNetwork<Args extends unknown[]>(
  handler: (request: Request, ...args: Args) => Promise<Response> | Response,
) {
  return async (request: Request, ...args: Args): Promise<Response> => {
    try {
      await simulateNetwork()
    } catch (error) {
      if (error instanceof ServerDownError) {
        return errorResponse(error.status, error.message)
      }
      throw error
    }

    const forced = Number(request.headers.get('x-simulate-status'))
    if (forced >= 400 && forced < 600) {
      return errorResponse(forced, `Simulated ${forced} response.`)
    }

    return handler(request, ...args)
  }
}
