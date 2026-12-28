/** Error from the API. `fields` holds messages per form field, when there are any. */
export class ApiError extends Error {
  constructor(message, status, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

let onLoggedOut = () => {};
export const setLoggedOutHandler = (handler) => {
  onLoggedOut = handler;
};

/** Calls /api/admin. Plain objects are sent as JSON, files as they are. */
export async function api(path, { method = "GET", body } = {}) {
  const isFile = body instanceof Blob;
  let response;
  try {
    response = await fetch(`/api/admin${path}`, {
      method,
      headers: body && { "Content-Type": isFile ? body.type : "application/json" },
      body: body && !isFile ? JSON.stringify(body) : body,
    });
  } catch {
    throw new ApiError("Cannot reach the server. Is it running?", 0);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && path !== "/login") onLoggedOut();
    throw new ApiError(data?.error ?? "Something went wrong. Is the server running?", response.status, data?.fields);
  }
  return data;
}
