/**
 * Provisional, backend-agnostic UI state model for dashboard data.
 * userMessage and userNotice must be safe, understandable presentation text;
 * keep raw server errors outside this model.
 */
export type DashboardDataState<T> =
  | { status: "loading" }
  | { status: "error"; userMessage: string }
  | { status: "empty" }
  | { status: "partial"; data: T; userNotice: string }
  | { status: "success"; data: T };
