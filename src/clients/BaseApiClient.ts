// src/clients/BaseApiClient.ts
import { APIRequestContext, APIResponse } from "@playwright/test";

type RequestOptions = {
  data?: unknown; //это боди
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  params?: Record<string, any>; //для запроса с ?параметрами
  headers?: { [key: string]: string };
};

export class BaseApiClient {
  protected readonly request: APIRequestContext;

  constructor(requestContext: APIRequestContext) {
    this.request = requestContext;
  }

  /**
   * Защищенный метод для отправки всех API-запросов.
   * Он будет вызываться из дочерних клиентов (WantlistClient и т.д.).
   * @param method - HTTP-метод ('get', 'post', 'put', 'delete')
   * @param path - Путь к эндпоинту (например, '/users/test/wants')
   * @param options - Дополнительные опции (тело, параметры, заголовки)
   * @returns - Промис с типизированным ответом
   */
  /**
   * Sends an API request using the specified HTTP method and path.
   * 
   * @template T - The expected type of the response data.
   * @param {('get'|'post'|'put'|'delete'|'patch')} method - The HTTP method to use for the request.
   * @param {string} path - The API endpoint path.
   * @param {RequestOptions} [options={}] - Additional options for the request.
   * @param {unknown} [options.data] - The request body data.
   * @param {Record<string, any>} [options.params] - Query parameters for the request.
   * @param {{ [key: string]: string }} [options.headers] - Custom headers for the request.
   * @returns {Promise<T>} A promise that resolves to the response data of type T.
   * @throws {Error} If the API request fails, an error is thrown with details about the failure.
   */
  protected async sendApiRequest<T>(
    method: "get" | "post" | "put" | "delete" | "patch",
    path: string,
    options: RequestOptions = {},
  ): Promise<T> {
    console.log(`API Request: ${method.toUpperCase()} ${path}`);
  
    const response: APIResponse = await this.request[method](path, {
      data: options.data,
      params: options.params,
      headers: options.headers,
    });
  
    if (!response.ok()) {
      const errorText = await response.text();
      throw new Error(
        `API request failed: ${response.status()} ${response.statusText()}. ` +
          `Method: ${method.toUpperCase()}, Path: ${path}. Body: ${errorText}`,
      );
    }
  
    console.log(`API Response: ${response.status()} ${response.statusText()}`);
  
    // в удалении боди нет
    if (response.status() === 204) {
      return undefined as T;
    }
    return (await response.json()) as T;
  }
} //возвращать статус
