export type ActionResult = {
  status: "idle" | "success" | "error";
  message: string;
  redirectTo?: string;
};
export const initialResult: ActionResult = { status: "idle", message: "" };
export class InputError extends Error {}
export function actionError(error: unknown): ActionResult {
  if (error instanceof InputError)
    return { status: "error", message: error.message };
  console.error(
    "Operasi budgeting gagal",
    error instanceof Error ? error.name : "UnknownError",
  );
  return {
    status: "error",
    message: "Belum berhasil menyimpan. Coba lagi sebentar.",
  };
}
