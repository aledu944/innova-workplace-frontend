import { createStartHandler, defaultStreamHandler } from '@tanstack/react-start-server'
import { FastResponse } from 'srvx'

import { withSecurityHeaders } from '#/shared/server/security-headers'

globalThis.Response = FastResponse

const handler = createStartHandler(defaultStreamHandler)

export default {
    fetch: async (...args: Parameters<typeof handler>) => withSecurityHeaders(await handler(...args)),
}
