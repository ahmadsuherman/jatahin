"use client";
import { useRef, useState } from "react";
import { useSpeechRecognition } from "@/lib/use-speech-recognition";
import { Icon } from "@/components/ui/icon";
import { displayDay } from "@/lib/calendar";
import { rupiah } from "@/lib/money";
import { parseVoiceExpense } from "./voice-parser";
import { scanReceiptAction } from "./actions";

export interface ExpenseDraft {
  name: string;
  amount: number;
  spentOn?: string;
}
type Notice = { tone: "info" | "error"; text: string } | null;

const MAX_EDGE = 1600;

async function shrinkPhoto(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85),
  );
  if (!blob) throw new Error("Foto tidak bisa diproses.");
  return new File([blob], "struk.jpg", { type: "image/jpeg" });
}

export function ExpenseQuickInput({
  start,
  lastDay,
  today,
  receiptEnabled,
  onDraft,
}: {
  start: string;
  lastDay: string;
  today: string;
  receiptEnabled: boolean;
  onDraft: (draft: ExpenseDraft) => void;
}) {
  const [scanning, setScanning] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const photo = useRef<HTMLInputElement>(null);
  const voice = useSpeechRecognition({
    onFinish: finishVoice,
    onError: (text) => setNotice({ tone: "error", text }),
  });
  const { supported: voiceSupported, listening, transcript } = voice;

  const inPeriod = (day: string) => day >= start && day <= lastDay;

  function finishVoice(text: string) {
    if (!text.trim()) {
      setNotice({ tone: "error", text: "Suara belum terdengar. Coba lagi lebih dekat ke mikrofon." });
      return;
    }
    const result = parseVoiceExpense(text, today);
    if (!result.ok) {
      setNotice({ tone: "error", text: result.message });
      return;
    }
    if (!inPeriod(result.spentOn)) {
      setNotice({ tone: "error", text: `${displayDay(result.spentOn)} berada di luar periode jatah ini.` });
      return;
    }
    onDraft(result);
    setNotice({
      tone: "info",
      text: `Terisi: ${result.name}, ${rupiah(result.amount)}, ${displayDay(result.spentOn)}. Periksa lalu simpan.`,
    });
  }

  function toggleVoice() {
    if (!listening) setNotice(null);
    voice.toggle();
  }

  async function readReceipt(file: File | undefined) {
    if (!file) return;
    setScanning(true);
    setNotice(null);
    voice.clear();
    try {
      const form = new FormData();
      form.set("photo", await shrinkPhoto(file));
      const result = await scanReceiptAction(form);
      if (result.status === "error") {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      const { name, amount, spentOn } = result.draft;
      const usable = spentOn && inPeriod(spentOn) ? spentOn : undefined;
      onDraft({ name, amount, spentOn: usable });
      setNotice({
        tone: usable ? "info" : "error",
        text: usable
          ? `Terisi dari struk: ${name}, ${rupiah(amount)}, ${displayDay(usable)}. Periksa lalu simpan.`
          : `Terisi dari struk: ${name}, ${rupiah(amount)}. ${spentOn ? `Tanggal struk (${displayDay(spentOn)}) di luar periode ini` : "Tanggal di struk tidak terbaca"}, isi tanggalnya sendiri.`,
      });
    } catch {
      setNotice({ tone: "error", text: "Foto belum bisa dikirim. Periksa koneksi lalu coba lagi." });
    } finally {
      setScanning(false);
      if (photo.current) photo.current.value = "";
    }
  }

  if (!voiceSupported && !receiptEnabled) return null;
  return (
    <div className="space-y-3">
      <div className={`grid ${receiptEnabled ? "grid-cols-2" : "grid-cols-1"} gap-2.5`}>
        {voiceSupported && (
          <button
            type="button"
            className="tile choice flex min-h-14 items-center justify-center gap-2.5 px-3 text-sm font-medium"
            onClick={toggleVoice}
            disabled={scanning}
            aria-pressed={listening}
          >
            {listening ? (
              <span aria-hidden="true" className="voice-bars"><i /><i /><i /><i /></span>
            ) : (
              <Icon name="mic" className="h-5 w-5 text-accent" />
            )}
            {listening ? "Selesai bicara" : "Isi pakai suara"}
          </button>
        )}
        {receiptEnabled && (
          <button
            type="button"
            className="tile flex min-h-14 items-center justify-center gap-2.5 px-3 text-sm font-medium"
            onClick={() => photo.current?.click()}
            disabled={scanning || listening}
          >
            <Icon name="camera" className="h-5 w-5 text-accent" />
            {scanning ? "Membaca struk…" : "Foto struk"}
          </button>
        )}
      </div>
      {receiptEnabled && (
        <input
          ref={photo}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(event) => readReceipt(event.currentTarget.files?.[0])}
        />
      )}
      {voiceSupported && (
        <p className="text-xs leading-relaxed text-muted">
          Sebut untuk apa, kapan, dan berapa: &ldquo;Makan siang 35 ribu hari ini&rdquo;.
          {receiptEnabled && " Foto struk tidak disimpan."}
        </p>
      )}
      {!voiceSupported && receiptEnabled && (
        <p className="text-xs leading-relaxed text-muted">Foto struk dibaca otomatis dan tidak disimpan.</p>
      )}
      {transcript && (
        <p className="rounded-xl bg-surface/60 px-3 py-2 text-sm italic text-muted" aria-live="polite">
          &ldquo;{transcript}&rdquo;
        </p>
      )}
      {notice && (
        <p
          role={notice.tone === "error" ? "alert" : "status"}
          className={`rounded-xl px-3 py-2 text-sm leading-relaxed ${notice.tone === "error" ? "bg-danger/10 text-danger" : "bg-accent/10 text-accent"}`}
        >
          {notice.text}
        </p>
      )}
    </div>
  );
}
