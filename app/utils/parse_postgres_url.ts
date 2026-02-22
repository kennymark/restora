/**
 * Parse a PostgreSQL connection URL into components.
 * Supports: postgresql://user:password@host:port/database
 * Password may be URL-encoded; user/host/database are decoded.
 */
export function parsePostgresUrl(url: string): {
  host: string
  port: number
  databaseName: string
  username: string
  password: string
} {
  const trimmed = url.trim()
  if (!/^postgres(?:ql)?:\/\//i.test(trimmed)) {
    throw new Error('Invalid PostgreSQL URL: must start with postgresql:// or postgres://')
  }

  const withoutProtocol = trimmed.replace(/^postgres(?:ql)?:\/\//i, '')
  const atIndex = withoutProtocol.lastIndexOf('@')
  if (atIndex === -1) {
    throw new Error('Invalid PostgreSQL URL: missing @ in authority')
  }

  const userInfo = withoutProtocol.slice(0, atIndex)
  const hostPath = withoutProtocol.slice(atIndex + 1)
  const colonIndex = userInfo.indexOf(':')
  const username =
    colonIndex === -1 ? decodeURIComponent(userInfo) : decodeURIComponent(userInfo.slice(0, colonIndex))
  const password = colonIndex === -1 ? '' : decodeURIComponent(userInfo.slice(colonIndex + 1))

  const slashIndex = hostPath.indexOf('/')
  const hostPort = slashIndex === -1 ? hostPath : hostPath.slice(0, slashIndex)
  const databaseName =
    slashIndex === -1 ? '' : decodeURIComponent(hostPath.slice(slashIndex + 1).split('?')[0] ?? '')

  const lastColon = hostPort.lastIndexOf(':')
  let host: string
  let port: number
  if (lastColon === -1) {
    host = decodeURIComponent(hostPort)
    port = 5432
  } else {
    host = decodeURIComponent(hostPort.slice(0, lastColon))
    const portStr = hostPort.slice(lastColon + 1)
    port = parseInt(portStr, 10)
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error('Invalid port in PostgreSQL URL')
    }
  }

  if (!username) throw new Error('Invalid PostgreSQL URL: missing username')
  if (!databaseName) throw new Error('Invalid PostgreSQL URL: missing database name')

  return { host, port, databaseName, username, password }
}
