/* eslint-disable @typescript-eslint/no-explicit-any */
import type { UseMutationOptions, UseQueryOptions } from '@tanstack/react-query'
import type { AxiosResponse } from 'axios'

import {
  type FetchAPIOptions,
  type ResponseWrapper,
  fetchAPI
} from '../client/fetch'
import type { InferRawInput, InferRawOutput } from '../types/socket'
import { type Namespace, forgeConfig } from './scope'
import { getFormData, hasFile, joinObjectsRecursively } from './utils'

type QueryRawOptions = Omit<FetchAPIOptions, 'method' | 'body'>
type MutateRawOptions = Omit<FetchAPIOptions, 'method' | 'body'>

/**
 * ForgeEndpoint is a chainable API endpoint handler for making type-safe
 * HTTP requests, designed to pair with LifeForge Server API schema and React Query.
 *
 * Usage is chainable and ergonomic:
 * - Set query parameters using `.input()`
 * - Get React Query options via `.queryOptions()` and `.mutationOptions()`
 * - Execute requests directly with `.query()` and `.mutate()`
 *
 * @template T The endpoint type, inferred from API schema, must include `__isForgeContract: true`.
 *
 * @example
 * ```typescript
 * // Using with React Query
 * const usersQuery = useQuery(forgeAPI.users.list.input({ page: 1 }).queryOptions())
 *
 * // Direct execution
 * const users = await forgeAPI.users.list.input({ page: 1 }).query()
 * ```
 */
export class ForgeEndpoint<T extends { __isForgeContract: true } = any> {
  /** Internal type marker for type inference */
  public __type!: T

  /** Query parameters storage */
  protected inputData: Record<string, any> | undefined

  /**
   * Creates a new ForgeEndpoint for a specific route.
   * @param namespace - Mutable namespace holder bound by the host
   * @param route - The endpoint path (e.g., 'users/list')
   */
  private apiHost?: string

  constructor(
    private namespace: Namespace,
    private route: string
  ) {}

  private get resolvedConfig() {
    const namespace = this.namespace.value

    return {
      apiHost:
        this.apiHost ||
        forgeConfig.apiHost ||
        (typeof window !== 'undefined' ? window.location.origin : ''),
      prefix: namespace ? `modules/${namespace}` : ''
    }
  }

  /**
   * Returns the current cache key, which includes the route and query params.
   * Useful for React Query's `queryKey`.
   */
  get key() {
    const { prefix } = this.resolvedConfig

    const prefixParts = prefix ? prefix.split('/').filter(Boolean) : []

    return [
      ...prefixParts,
      ...this.route.split('/').filter(Boolean),
      this.inputData ?? null
    ].filter(Boolean)
  }

  /**
   * Returns the full endpoint URL (absolute), including query string if present.
   */
  get endpoint() {
    const { apiHost, prefix } = this.resolvedConfig

    const path = this.getPath(prefix)

    // Handle relative URLs (e.g., /api)
    if (apiHost.startsWith('/')) {
      const origin = typeof window !== 'undefined' ? window.location.origin : ''

      const normalizedPath = path.startsWith('/') ? path : `/${path}`

      return `${origin}${apiHost}${normalizedPath}`
    }

    return new URL(path, apiHost).toString()
  }

  /**
   * Updates the API host for this endpoint.
   * @param apiHost - The new base URL
   * @returns This endpoint instance for chaining
   */
  setHost(apiHost: string) {
    this.apiHost = apiHost

    return this
  }

  /**
   * Sets query parameters for the endpoint.
   * Parameters are merged with any existing parameters.
   *
   * @param data - Object of query parameters matching the input schema
   * @returns This endpoint instance for chaining
   *
   * @example
   * ```typescript
   * forgeAPI.users.list.input({ page: 1, limit: 10 }).query()
   * ```
   */
  input(data: InferRawInput<T>['query']) {
    this.inputData = joinObjectsRecursively(
      this.inputData || {},
      data as Record<string, any>
    )

    return this
  }

  /**
   * Generates a React Query `UseQueryOptions` object for the current endpoint.
   * @param options Optional overrides (excluding `queryKey` and `queryFn`)
   * @returns Options for use in React Query's `useQuery`
   */
  queryOptions(
    options: Omit<UseQueryOptions<any>, 'queryFn' | 'queryKey'> & {
      queryKey?: unknown[]
    } = {}
  ): UseQueryOptions<InferRawOutput<T>> {
    return {
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      queryKey: options.queryKey ? options.queryKey : this.key,
      queryFn: () => this.query(),
      retry: false,
      ...options
    }
  }

  /**
   * Generates a React Query `UseQueryOptions` object for raw queries.
   * @param options Optional overrides (excluding `queryKey` and `queryFn`)
   * @returns Options for use in React Query's `useQuery`
   */
  rawQueryOptions(
    options: Omit<UseQueryOptions<any>, 'queryFn' | 'queryKey'> & {
      queryKey?: unknown[]
    } = {}
  ): UseQueryOptions<InferRawOutput<T>> {
    return {
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      queryKey: options.queryKey
        ? [...options.queryKey, 'raw']
        : [...this.key, 'raw'],
      queryFn: () => this.queryRaw(),
      retry: false,
      ...options
    }
  }

  /**
   * Generates a React Query `UseMutationOptions` object for the current endpoint.
   * @param options Optional overrides (excluding `mutationKey` and `mutationFn`)
   * @returns Options for use in React Query's `useMutation`
   */
  mutationOptions(
    options: Omit<
      UseMutationOptions<InferRawOutput<T>, any, InferRawInput<T>['body']>,
      'mutationKey' | 'mutationFn'
    > = {}
  ): UseMutationOptions<InferRawOutput<T>, any, InferRawInput<T>['body']> {
    return {
      mutationKey: this.key,
      mutationFn: (data: InferRawInput<T>['body']) => {
        return this.mutate(data)
      },
      retry: false,
      ...options
    }
  }

  /**
   * Generates a React Query `UseMutationOptions` object for raw mutations.
   * @param options Optional overrides (excluding `mutationKey` and `mutationFn`)
   * @returns Options for use in React Query's `useMutation`
   */
  rawMutationOptions(
    options: Omit<
      UseMutationOptions<InferRawOutput<T>, any, InferRawInput<T>['body']>,
      'mutationKey' | 'mutationFn'
    > = {}
  ): UseMutationOptions<InferRawOutput<T>, any, InferRawInput<T>['body']> {
    return {
      mutationKey: [...this.key, 'raw'],
      mutationFn: (data: Partial<T>) => {
        const { apiHost, prefix } = this.resolvedConfig

        const path = this.getPath(prefix)

        return fetchAPI(apiHost, path, {
          method: 'POST',
          moduleNamespace: this.namespace.value,
          body: hasFile(data) ? getFormData(data) : data
        })
      },
      retry: false,
      ...options
    }
  }

  /**
   * Triggers a GET request to the current endpoint.
   *
   * @returns Promise resolving to the API response
   */
  async query(): Promise<InferRawOutput<T>> {
    return this.queryRaw()
  }

  /**
   * Triggers a raw GET request to the current endpoint.
   *
   * @returns Promise resolving to the API response
   */
  queryRaw(
    options: { raw: true } & QueryRawOptions
  ): Promise<AxiosResponse<ResponseWrapper<InferRawOutput<T>>>>

  queryRaw(
    options?: { raw?: false } & QueryRawOptions
  ): Promise<InferRawOutput<T>>

  queryRaw(
    options: { raw?: boolean } & QueryRawOptions = {}
  ): Promise<
    AxiosResponse<ResponseWrapper<InferRawOutput<T>>> | InferRawOutput<T>
  > {
    const { apiHost, prefix } = this.resolvedConfig

    const path = this.getPath(prefix)
    const { raw, ...rest } = options

    if (raw) {
      return fetchAPI<InferRawOutput<T>>(apiHost, path, {
        raw: true as const,
        method: 'GET',
        moduleNamespace: this.namespace.value,
        ...rest
      })
    }

    return fetchAPI<InferRawOutput<T>>(apiHost, path, {
      method: 'GET',
      moduleNamespace: this.namespace.value,
      ...rest
    })
  }

  /**
   * Triggers a raw POST request to the current endpoint.
   * Supports file uploads with FormData.
   *
   * @param data The body data for the request
   * @returns Promise resolving to the API response
   */
  mutateRaw(
    data: InferRawInput<T>['body'] | FormData,
    options: { raw: true } & MutateRawOptions
  ): Promise<AxiosResponse<ResponseWrapper<InferRawOutput<T>>>>

  mutateRaw(
    data: InferRawInput<T>['body'] | FormData,
    options?: { raw?: false } & MutateRawOptions
  ): Promise<InferRawOutput<T>>

  mutateRaw(
    data: InferRawInput<T>['body'] | FormData,
    options: { raw?: boolean } & MutateRawOptions = {}
  ): Promise<
    AxiosResponse<ResponseWrapper<InferRawOutput<T>>> | InferRawOutput<T>
  > {
    const { apiHost, prefix } = this.resolvedConfig

    const path = this.getPath(prefix)
    const payloadData = data
    const { raw, ...rest } = options

    if (raw) {
      return fetchAPI<InferRawOutput<T>>(apiHost, path, {
        raw: true as const,
        method: 'POST',
        moduleNamespace: this.namespace.value,
        ...rest,
        body:
          payloadData instanceof FormData
            ? payloadData
            : hasFile(payloadData)
              ? getFormData(payloadData)
              : payloadData
      })
    }

    return fetchAPI<InferRawOutput<T>>(apiHost, path, {
      method: 'POST',
      moduleNamespace: this.namespace.value,
      ...rest,
      body:
        payloadData instanceof FormData
          ? payloadData
          : hasFile(payloadData)
            ? getFormData(payloadData)
            : payloadData
    })
  }

  /**
   * Triggers a POST request to the current endpoint.
   *
   * If the data contains files (File or Blob objects), it is sent as FormData.
   *
   * @param data The body data for the request
   * @returns Promise resolving to the API response
   */
  async mutate(data: InferRawInput<T>['body']): Promise<InferRawOutput<T>> {
    return this.mutateRaw(data)
  }

  /**
   * Constructs the endpoint path with query parameters if present.
   */
  protected getPath(prefix?: string) {
    let endpoint = prefix ? `${prefix}/${this.route}` : `${this.route}`

    if (this.inputData) {
      const queryString = Object.entries(this.inputData)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => {
          // Manually encode to preserve + signs
          const encodedKey = encodeURIComponent(key)

          const encodedValue = encodeURIComponent(String(value))

          return `${encodedKey}=${encodedValue}`
        })
        .join('&')

      if (queryString) {
        endpoint += `?${queryString}`
      }
    }

    return endpoint
  }
}
