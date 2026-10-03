import { requireUser } from "@/server/require-user";
import { userTemplates } from "@/server/queries/profile";
import { TemplateForm } from "@/features/templates/template-form";
import { TemplateList } from "@/features/templates/template-list";
export default async function Templates() {
  const user = await requireUser(),
    templates = await userTemplates(user.id);
  return (
    <div className="mx-auto max-w-xl space-y-7">
      <header>
        <p className="eyebrow">Kebutuhan yang berulang</p>
        <h1 className="page-title mt-3">Rutinitasmu.</h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Susun sekali, jadi target setiap cycle. Perubahan template berlaku
          pada cycle berikutnya.
        </p>
      </header>
      <section>
        <h2 className="section-title mb-4">
          Template aktif{" "}
          <span className="text-muted">· {templates.length}</span>
        </h2>
        {templates.length ? (
          <TemplateList templates={templates} />
        ) : (
          <p className="rounded-2xl border border-dashed border-line/20 p-5 text-sm text-muted">
            Belum ada template. Tambahkan kebutuhan rutin pertamamu di bawah.
          </p>
        )}
      </section>
      <section>
        <h2 className="section-title mb-4">Tambah rutinitas</h2>
        <TemplateForm />
      </section>
    </div>
  );
}
