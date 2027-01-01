import ClientError from '../response/ClientError'

export interface PostgresError {
  code?: string
  detail?: string
}

const UNIQUE_DETAIL = /Key \((.+?)\)=\(.*?\) already exists/
const FOREIGN_KEY_DETAIL =
  /Key \((.+?)\)=\(.*?\) is not present in table "(.+?)"/

/**
 * Extracts the underlying Postgres error details from a raw driver error or
 * drizzle's `DrizzleQueryError` (which wraps the driver error in `.cause`).
 */
export function getPostgresError(err: unknown): PostgresError | null {
  const source = (err as { cause?: unknown } | null | undefined)?.cause ?? err

  if (!source || typeof source !== 'object') {
    return null
  }

  const pg = source as PostgresError

  return typeof pg.code === 'string' ? pg : null
}

/**
 * Maps a raw Postgres constraint error to a `ClientError`:
 * - `23503` (foreign key violation) → `404`
 * - `23505` (unique violation) → `409`
 *
 * Handles both bare `postgres` errors and drizzle's `DrizzleQueryError`, which
 * wraps the driver error in `.cause`. Returns `null` for anything else.
 */
export function mapDatabaseError(err: unknown): ClientError | null {
  const pg = getPostgresError(err)

  if (!pg) {
    return null
  }

  if (pg.code === '23505') {
    const match = pg.detail?.match(UNIQUE_DETAIL)

    return new ClientError(
      match ? `Duplicate value for "${match[1]}"` : 'Duplicate value',
      409
    )
  }

  if (pg.code === '23503') {
    const match = pg.detail?.match(FOREIGN_KEY_DETAIL)

    return new ClientError(
      match
        ? `Related "${match[2]}" record not found (${match[1]})`
        : 'Related record not found',
      404
    )
  }

  return null
}
