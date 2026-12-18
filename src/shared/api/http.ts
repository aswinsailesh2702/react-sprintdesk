export class ApiError extends Error {
    status: number;
  
    constructor(status: number, message: string) {
      super(message);
      this.name = "ApiError";
      this.status = status;
    }
  }
  
  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(path, init);
  
    if (!response.ok) {
      let message = response.statusText || "Request failed";
      try {
        const body = await response.json();
        if (body && typeof body.message === "string") {
          message = body.message;
        }
      } catch {
        // body is not JSON, keep the status text
      }
      throw new ApiError(response.status, message);
    }
  
    if (response.status === 204) {
      return undefined as T;
    }
  
    return (await response.json()) as T;
  }
  
  export const http = {
    get<T>(path: string, signal?: AbortSignal): Promise<T> {
      return request<T>(path, { method: "GET", signal });
    },
    post<T>(path: string, body: unknown): Promise<T> {
      return request<T>(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    },
    patch<T>(path: string, body: unknown): Promise<T> {
      return request<T>(path, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    },
    delete<T>(path: string): Promise<T> {
      return request<T>(path, { method: "DELETE" });
    },
};