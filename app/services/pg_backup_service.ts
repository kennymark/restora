import { spawn } from 'node:child_process'
import { mkdirSync, statSync } from 'node:fs'
import { dirname } from 'node:path'
import encryption from '@adonisjs/core/services/encryption'
/** Connection info for pg_dump / pg_restore. Use a Database model instance (password decrypted from passwordEncrypted). */
export interface PgConnectionInfo {
  host: string
  port: number
  databaseName: string
  username: string
  passwordEncrypted: string
}

export interface PgDumpOptions {
  /** Database connection (password will be decrypted from passwordEncrypted). */
  database: PgConnectionInfo
  /** Absolute path for the dump file (e.g. .dump or .sql). Use .dump for custom format (pg_restore). */
  outputPath: string
  /** Use custom format (-Fc) for pg_restore; if false, produces plain SQL for psql. Default true. */
  customFormat?: boolean
}

export interface PgDumpResult {
  path: string
  sizeBytes: number
}

export interface PgRestoreOptions {
  /** Target database to restore into (password will be decrypted). */
  database: PgConnectionInfo
  /** Absolute path to the dump file (custom format .dump or plain .sql). */
  backupFilePath: string
  /** If true, backupFilePath is plain SQL and we use psql; otherwise pg_restore for custom format. Default false. */
  plainSql?: boolean
}

/**
 * Run pg_dump to dump a PostgreSQL database.
 * Requires pg_dump on PATH.
 */
export async function pgDump(options: PgDumpOptions): Promise<PgDumpResult> {
  const { database, outputPath, customFormat = true } = options
  const password =
    database.passwordEncrypted != null && database.passwordEncrypted !== ''
      ? (encryption.decrypt(database.passwordEncrypted) as string)
      : ''

  const dir = dirname(outputPath)
  try {
    mkdirSync(dir, { recursive: true })
  } catch {
    // dir may already exist
  }

  const args = [
    '-h',
    database.host,
    '-p',
    String(database.port),
    '-U',
    database.username,
    '-d',
    database.databaseName,
    '-f',
    outputPath,
  ]
  if (customFormat) {
    args.push('-Fc')
  }

  const env = { ...process.env, PGPASSWORD: password }

  await new Promise<void>((resolve, reject) => {
    const proc = spawn('pg_dump', args, {
      env,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let stderr = ''
    proc.stderr?.on('data', (chunk) => {
      stderr += chunk.toString()
    })
    proc.on('close', (code) => {
      if (code === 0) resolve()
      else reject(new Error(`pg_dump exited ${code}: ${stderr || 'no stderr'}`))
    })
    proc.on('error', (err) => reject(err))
  })

  const stat = statSync(outputPath)
  return { path: outputPath, sizeBytes: stat.size }
}

/**
 * Restore a database from a dump file.
 * For custom format (.dump): uses pg_restore.
 * For plain SQL (.sql): uses psql.
 * Requires pg_restore and/or psql on PATH.
 */
export async function pgRestore(options: PgRestoreOptions): Promise<void> {
  const { database, backupFilePath, plainSql = false } = options
  const password =
    database.passwordEncrypted != null && database.passwordEncrypted !== ''
      ? (encryption.decrypt(database.passwordEncrypted) as string)
      : ''

  const env = { ...process.env, PGPASSWORD: password }

  if (plainSql) {
    // psql -h ... -p ... -U ... -d dbname -f backup.sql
    const args = [
      '-h',
      database.host,
      '-p',
      String(database.port),
      '-U',
      database.username,
      '-d',
      database.databaseName,
      '-f',
      backupFilePath,
    ]
    await new Promise<void>((resolve, reject) => {
      const proc = spawn('psql', args, { env, stdio: ['ignore', 'pipe', 'pipe'] })
      let stderr = ''
      proc.stderr?.on('data', (chunk) => {
        stderr += chunk.toString()
      })
      proc.on('close', (code) => {
        if (code === 0) resolve()
        else reject(new Error(`psql exited ${code}: ${stderr || 'no stderr'}`))
      })
      proc.on('error', (err) => reject(err))
    })
    return
  }

  // pg_restore -h ... -p ... -U ... -d dbname --no-owner --no-acl backup.dump
  const args = [
    '-h',
    database.host,
    '-p',
    String(database.port),
    '-U',
    database.username,
    '-d',
    database.databaseName,
    '--no-owner',
    '--no-acl',
    backupFilePath,
  ]

  await new Promise<void>((resolve, reject) => {
    const proc = spawn('pg_restore', args, { env, stdio: ['ignore', 'pipe', 'pipe'] })
    let stderr = ''
    proc.stderr?.on('data', (chunk) => {
      stderr += chunk.toString()
    })
    proc.on('close', (code) => {
      // pg_restore may exit 1 for non-fatal warnings (e.g. "already exists"); treat as success for now
      if (code === 0 || code === 1) resolve()
      else reject(new Error(`pg_restore exited ${code}: ${stderr || 'no stderr'}`))
    })
    proc.on('error', (err) => reject(err))
  })
}
