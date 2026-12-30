/** Untuk data pelengkap: jika database lambat atau tabelnya belum ada, halaman tetap terbuka tanpanya. */
export async function optionalRows<T>(label: string, load: () => Promise<T[]>): Promise<T[]> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      load(),
      new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("Timeout")), 2500); }),
    ]);
  } catch (error) {
    console.error(`${label} gagal dimuat`, error instanceof Error ? error.name : "UnknownError");
    return [];
  } finally {
    clearTimeout(timer);
  }
}
