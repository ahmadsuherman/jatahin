"use client";
import {
  createContext,
  useContext,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { initialResult, type ActionResult } from "@/lib/action-result";
import { useFormValidity, type FormValidator } from "@/lib/use-form-validity";
type ServerAction = (
  previous: ActionResult,
  form: FormData,
) => Promise<ActionResult>;
const FormContext = createContext({ result: initialResult, pending: false, valid: false });
export function useActionForm() {
  return useContext(FormContext);
}
export function ActionForm({
  serverAction,
  children,
  className,
  onSuccess,
  onPendingChange,
  validate,
}: {
  serverAction: ServerAction;
  children: ReactNode;
  className?: string;
  onSuccess?: (form: FormData) => void;
  onPendingChange?: (pending: boolean) => void;
  validate?: FormValidator;
}) {
  const { form: formRef, valid } = useFormValidity(validate);
  const [result, setResult] = useState(initialResult);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const router = useRouter();
  const pathname = usePathname();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    busy.current = true;
    setPending(true);
    onPendingChange?.(true);
    try {
      const data = new FormData(form);
      const next = await serverAction(result, data);
      setResult(next);
      if (next.status === "success") {
        form.reset();
        onSuccess?.(data);
        if (next.redirectTo && next.redirectTo !== pathname) router.push(next.redirectTo);
      }
    } catch {
      setResult({
        status: "error",
        message: "Koneksi terputus. Periksa catatanmu sebelum mencoba kembali.",
      });
    } finally {
      busy.current = false;
      setPending(false);
      onPendingChange?.(false);
    }
  }
  return (
    <FormContext.Provider value={{ result, pending, valid }}>
      <form ref={formRef} onSubmit={submit} className={className} aria-busy={pending}>
        {children}
      </form>
    </FormContext.Provider>
  );
}
