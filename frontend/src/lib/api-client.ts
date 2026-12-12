/**
 * Backend-independent JSON transport. This module defines no routes, DTOs,
 * authentication, or runtime response validation.
 */

export type ApiClientErrorKind = "http" | "network" | "invalid-response" | "request";

export class ApiClientError extends Error {
  readonly kind: ApiClientErrorKind;
  readonly status?: number;
  readonly userMessage: string;

  constructor(kind: ApiClientErrorKind, userMessage: string, status?: number) {
    super(userMessage);
    this.name = "ApiClientError";
    this.kind = kind;
    this.status = status;
    this.userMessage = userMessage;
  }
}

export interface JsonRequestOptions {
  method: NonNullable<RequestInit["method"]>;
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal;
}

export interface ApiClient {
  requestJson<TResponse>(path: string, options: JsonRequestOptions): Promise<TResponse | undefined>;
}

const HTTP_ERROR_MESSAGE = "The service couldn't complete this request. Please try again.";
const NETWORK_ERROR_MESSAGE = "The service couldn't be reached. Check your connection and try again.";
const INVALID_RESPONSE_MESSAGE = "The service returned a response the app couldn't read.";
const REQUEST_ERROR_MESSAGE = "This request couldn't be prepared.";

/** Create a JSON client using an explicitly supplied base URL. */
export function createApiClient(baseUrl: string): ApiClient {
  const base = parseBaseUrl(baseUrl);
  const basePath = base.pathname.endsWith("/") ? base.pathname : `${base.pathname}/`;
  base.pathname = basePath;

  return {
    async requestJson<TResponse>(path: string, options: JsonRequestOptions): Promise<TResponse | undefined> {
      let request: Request;
      try {
        const url = resolveRequestUrl(base, basePath, path);
        const headers = new Headers(options.headers);
        headers.set("Accept", "application/json");

        let body: string | undefined;
        if (options.body !== undefined) {
          body = JSON.stringify(options.body);
          if (body === undefined) {
            throw new ApiClientError("request", REQUEST_ERROR_MESSAGE);
          }
          headers.set("Content-Type", "application/json");
        }

        request = new Request(url, {
          method: options.method,
          headers,
          body,
          signal: options.signal,
        });
      } catch (error) {
        if (error instanceof ApiClientError) {
          throw error;
        }
        throw new ApiClientError("request", REQUEST_ERROR_MESSAGE);
      }

      let response: Response;
      try {
        response = await fetch(request);
      } catch (error) {
        if (isAbortError(error, options.signal)) {
          throw error;
        }
        throw new ApiClientError("network", NETWORK_ERROR_MESSAGE);
      }

      if (!response.ok) {
        throw new ApiClientError("http", HTTP_ERROR_MESSAGE, response.status);
      }

      if (response.status === 204) {
        return undefined;
      }

      let responseText: string;
      try {
        responseText = await response.text();
      } catch (error) {
        if (isAbortError(error, options.signal)) {
          throw error;
        }
        throw new ApiClientError("network", NETWORK_ERROR_MESSAGE);
      }

      try {
        return JSON.parse(responseText) as TResponse;
      } catch {
        throw new ApiClientError("invalid-response", INVALID_RESPONSE_MESSAGE);
      }
    },
  };
}

function parseBaseUrl(baseUrl: string): URL {
  let base: URL;
  try {
    base = new URL(baseUrl);
  } catch {
    throw new TypeError("API base URL must be an absolute HTTP(S) URL.");
  }

  if (
    (base.protocol !== "http:" && base.protocol !== "https:") ||
    base.username !== "" ||
    base.password !== "" ||
    base.search !== "" ||
    base.hash !== ""
  ) {
    throw new TypeError("API base URL must be an absolute HTTP(S) URL without credentials, query, or fragment.");
  }

  return base;
}

function resolveRequestUrl(base: URL, basePath: string, path: string): URL {
  if (!path || path.startsWith("//") || path.includes("\\") || /^[a-z][a-z\d+.-]*:/i.test(path)) {
    throw new TypeError("API request path must be relative to the configured base URL.");
  }

  const relativePath = path.replace(/^\/+/, "");
  const url = new URL(relativePath, base);
  if (url.origin !== base.origin || !url.pathname.startsWith(basePath)) {
    throw new TypeError("API request path must stay within the configured base URL.");
  }

  return url;
}

function isAbortError(error: unknown, signal?: AbortSignal): boolean {
  return signal?.aborted === true || (error instanceof Error && error.name === "AbortError");
}
