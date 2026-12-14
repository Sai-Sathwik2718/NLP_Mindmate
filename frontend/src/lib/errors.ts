/** Turn an Axios/FastAPI error into a readable message. */
export const getErrorMessage = (err: unknown, fallback = "Something went wrong. Please try again."): string => {
  const e = err as { response?: { status?: number; data?: { detail?: unknown } }; message?: string };
  const detail = e?.response?.data?.detail;
  if (Array.isArray(detail)) {
    return detail
      .map((d: { msg?: string; loc?: unknown[] }) => {
        const field = Array.isArray(d.loc) ? d.loc[d.loc.length - 1] : undefined;
        const msg = d.msg || JSON.stringify(d);
        return field && typeof field === "string" ? `${field}: ${msg}` : msg;
      })
      .join(" · ");
  }
  if (typeof detail === "string") return detail;
  if (e?.response?.status) return `${fallback} (error ${e.response.status})`;
  if (e?.response === undefined && e?.message) return "Can't reach the server. Check your connection and try again.";
  return fallback;
};
