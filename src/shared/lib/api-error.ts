import type { SerializedError } from '@reduxjs/toolkit'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'

type QueryError = FetchBaseQueryError | SerializedError | undefined

/** HTTP status of an RTK Query error, or undefined for network/serialization errors. */
export function getErrorStatus(error: QueryError): number | undefined {
  if (error && 'status' in error && typeof error.status === 'number') return error.status
  return undefined
}

export function isNotFoundError(error: QueryError): boolean {
  return getErrorStatus(error) === 404
}

/** 400: the server refused the data, so the same request would fail again. */
export function isBadRequestError(error: QueryError): boolean {
  return getErrorStatus(error) === 400
}

/** 409: the slot is taken or the status has changed meanwhile. */
export function isConflictError(error: QueryError): boolean {
  return getErrorStatus(error) === 409
}
