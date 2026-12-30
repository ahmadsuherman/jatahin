import { googleSignIn } from "./actions";

/** `invite` membawa pengguna kembali ke undangan tabungan setelah masuk. */
export function GoogleButton({ disabled, invite }: { disabled: boolean; invite?: string }) {
  return (
    <form action={googleSignIn}>
      <input type="hidden" name="intent" value="google" />
      {invite && <input type="hidden" name="invite" value={invite} />}
      <button disabled={disabled} className="secondary google-key !min-h-14 w-full !gap-3 !font-semibold">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M22 12.2c0-.7-.1-1.4-.2-2.2H12v4.2h5.6c-.3 1.3-1 2.4-2.1 3.1v2.6h3.4c2-1.8 3.1-4.4 3.1-7.7Z"
          />
          <path
            fill="#34A853"
            d="M12 22c2.8 0 5.2-.9 6.9-2.5l-3.4-2.6c-.9.6-2.1.9-3.5.9-2.7 0-5-1.8-5.8-4.3H2.7v2.7A10.4 10.4 0 0 0 12 22Z"
          />
          <path
            fill="#FBBC05"
            d="M6.2 13.5a6.4 6.4 0 0 1 0-3V7.8H2.7a10 10 0 0 0 0 8.4Z"
          />
          <path
            fill="#EA4335"
            d="M12 6.2c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 2.7 7.8l3.5 2.7C7 8 9.3 6.2 12 6.2Z"
          />
        </svg>
        Masuk dengan Google
      </button>
    </form>
  );
}
