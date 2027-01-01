import { emailGuides, emailScenes, highlights, messageTemplate, type MessageTemplate, type TemplateCategory } from "./message-templates";

export interface EmailLayout {
  template: string; subject: string; heading: string; body: string;
  /** Mengubah nama gambar di public/icons ("email/catat") menjadi alamat yang bisa dimuat. */
  image: (name: string) => string;
  links: { button: string; home: string; guide: string; contact: string; privacy: string; unsubscribe: string };
}

const escape = (text: string) => text
  .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const paragraphsOf = (body: string) => body.split(/\n\s*\n/).map((part) => part.trim()).filter(Boolean);
const FONT = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const TABLE = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"';
const GAP = '<tr><td style="font-size:0;line-height:14px;height:14px">&nbsp;</td></tr>';
const eyebrows: Record<TemplateCategory, string> = {
  kembali: "Salam dari Kiki", pengingat: "Pengingat Kiki", ucapan: "Ucapan hangat", kabar: "Kabar Jatahin",
};
// Setiap gambar diatur sendiri. Aturan umum untuk <img> akan merusak emoji, karena Gmail menggantinya dengan gambar.
const picture = (src: string, width: number, height: number, alt = "", style = "") =>
  `<img src="${escape(src)}" width="${width}" height="${height}" alt="${escape(alt)}" style="display:block;border:0;${style}">`;
const title = (text: string) => `<p class="ink" style="margin:0;${FONT};font-size:18px;line-height:25px;font-weight:700;letter-spacing:-.3px;color:#193A32">${text}</p>`;

function guideBlock({ email }: MessageTemplate) {
  const guide = email.guide && emailGuides[email.guide];
  if (!guide) return "";
  if (guide.type === "contoh") return `
      ${GAP}
      <tr><td class="card pad" style="background:#FFFFFF;border-radius:28px;padding:26px 32px 28px">
        <table ${TABLE}>
          <tr><td>${title(guide.title)}</td></tr>
          <tr><td style="padding-top:14px">
            <table ${TABLE} class="tile" style="background:#EAF3EC;border-radius:20px;border-bottom:4px solid #CBDDD0"><tr><td style="padding:18px 20px 20px;${FONT}">
              <p class="ink" style="margin:0;font-size:34px;line-height:40px;font-weight:700;letter-spacing:-1.2px;color:#193A32">${guide.amount} <span class="muted" style="font-size:15px;font-weight:500;letter-spacing:0;color:#5B6F68">${guide.unit}</span></p>
              <table ${TABLE} style="margin-top:14px"><tr>${Array.from({ length: 10 }, (_, index) => `
                <td width="10%" style="padding-right:${index < 9 ? 4 : 0}px"><div class="${index < guide.filled ? "on" : "off"}" style="height:12px;line-height:12px;font-size:0;border-radius:4px;background:${index < guide.filled ? "#24765E" : "#F3CDA0"}">&nbsp;</div></td>`).join("")}
              </tr></table>
              <table ${TABLE} style="margin-top:16px"><tr>${guide.facts.map(([label, value]) => `
                <td width="50%" valign="top" style="${FONT}"><p class="muted" style="margin:0;font-size:12px;line-height:18px;color:#5B6F68">${label}</p><p class="ink" style="margin:2px 0 0;font-size:15px;line-height:21px;font-weight:700;color:#193A32">${value}</p></td>`).join("")}
              </tr></table>
            </td></tr></table>
          </td></tr>
        </table>
      </td></tr>`;
  return `
      ${GAP}
      <tr><td class="card pad" style="background:#FFFFFF;border-radius:28px;padding:26px 32px 28px">
        <table ${TABLE}>
          <tr><td colspan="2" style="padding-bottom:4px">${title(guide.title)}</td></tr>${guide.steps.map(([step, note], index) => `
          <tr>
            <td width="36" valign="top" style="padding-top:16px"><table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td width="36" height="34" align="center" valign="middle" bgcolor="#24765E" style="width:36px;height:34px;background:#24765E;border-radius:11px;border-bottom:4px solid #16503F;${FONT};font-size:15px;line-height:20px;font-weight:700;color:#FFFFFF">${index + 1}</td></tr></table></td>
            <td valign="top" style="padding:16px 0 0 14px;${FONT}">
              <p class="ink" style="margin:0;font-size:15px;line-height:21px;font-weight:700;color:#193A32">${step}</p>
              <p class="muted" style="margin:2px 0 0;font-size:14px;line-height:21px;color:#5B6F68">${note}</p>
            </td>
          </tr>`).join("")}
        </table>
      </td></tr>`;
}

/** Tabel dan gaya inline, karena Gmail dan Outlook mengabaikan sebagian besar CSS modern. */
export function renderEmail({ template: id, subject, heading, body, image, links }: EmailLayout) {
  const template = messageTemplate(id);
  if (!template) throw new Error(`Template email "${id}" tidak ada.`);
  const { email, category } = template;
  const [light, base, dark, edge] = emailScenes[email.scene];
  const paragraphs = paragraphsOf(body);
  const reason = "Kamu menerima email ini karena punya akun Jatahin.";
  const footer = [["Buka Jatahin", links.home], ["Cara pakai", links.guide], ["Kontak", links.contact]];
  const features = email.highlights.length ? `
      ${GAP}
      <tr><td class="card pad" style="background:#FFFFFF;border-radius:28px;padding:26px 32px 28px">
        <table ${TABLE}>
          <tr><td colspan="2" style="padding-bottom:2px">${title("Yang menunggumu di Jatahin")}</td></tr>${email.highlights.map((key) => `
          <tr>
            <td width="48" valign="top" style="padding-top:18px">${picture(image(`email/${key}`), 48, 50)}</td>
            <td valign="top" style="padding:18px 0 0 14px;${FONT}">
              <p class="ink" style="margin:0;font-size:15px;line-height:22px;font-weight:700;color:#193A32">${highlights[key][0]}</p>
              <p class="muted" style="margin:2px 0 0;font-size:14px;line-height:21px;color:#5B6F68">${highlights[key][1]}</p>
            </td>
          </tr>`).join("")}
        </table>
      </td></tr>` : "";
  const html = `<!doctype html>
<html lang="id" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${escape(subject)}</title>
<style>
  body{margin:0;padding:0;width:100%!important;-webkit-text-size-adjust:100%}
  a.button:active{opacity:.85}
  @media (max-width:480px){.page{padding:16px 10px 28px!important}.pad{padding-left:20px!important;padding-right:20px!important}.title{font-size:26px!important;line-height:32px!important}}
  @media (prefers-color-scheme:dark){
    .page{background:#101A18!important}.card{background:#1F312B!important}.tile{background:#29423A!important;border-bottom-color:#090F0E!important}
    .ink{color:#EDF3EC!important}.muted{color:#A1B8AD!important}.link{color:#8AC9AA!important}.quote{background:#3A2F1E!important;border-bottom-color:#1B150C!important}
    .on{background:#8AC9AA!important}.off{background:#6B5233!important}
  }
</style>
</head>
<body style="margin:0;padding:0">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escape((paragraphs[0] ?? heading).slice(0, 140))}${"&#8199;&#847;".repeat(40)}</div>
<table ${TABLE} class="page" style="background:#F3F0E8;padding:32px 16px 40px">
  <tr><td align="center">
    <table ${TABLE} style="max-width:560px">
      <tr><td style="padding:0 4px 18px">
        <a href="${escape(links.home)}" style="text-decoration:none">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td>${picture(image("jatahin-192"), 38, 38, "", "border-radius:11px")}</td>
            <td class="ink" style="padding-left:10px;${FONT};font-size:20px;font-weight:700;letter-spacing:-.4px;color:#193A32">jatahin</td>
          </tr></table>
        </a>
      </td></tr>
      <tr><td align="center" bgcolor="${base}" style="background:${base};background-image:linear-gradient(155deg,${light},${base} 55%,${dark});border-radius:28px;border-bottom:6px solid ${edge};overflow:hidden">
        <table ${TABLE}>
          <tr><td align="center">${picture(image(`email/hero-${id}`), 560, 250, "Kiki, kucing Jatahin", "width:100%;max-width:560px;height:auto;border-radius:28px 28px 0 0")}</td></tr>
          <tr><td class="pad" align="center" style="padding:4px 32px 34px;${FONT}">
            <p style="margin:0;font-size:12px;line-height:18px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:#F8D3A2">${eyebrows[category]}</p>
            <h1 class="title" style="margin:8px 0 0;font-size:31px;line-height:38px;font-weight:700;letter-spacing:-1px;color:#FFFFFF">${escape(heading)}</h1>
          </td></tr>
        </table>
      </td></tr>
      ${GAP}
      <tr><td class="card pad" style="background:#FFFFFF;border-radius:28px;padding:28px 32px 32px">
        <table ${TABLE}>
          <tr><td class="ink" style="${FONT};font-size:16px;line-height:26px;color:#193A32">${paragraphs.map((text, index) => `
            <p style="margin:${index ? 16 : 0}px 0 0">${escape(text).replaceAll("\n", "<br>")}</p>`).join("")}
          </td></tr>
          <tr><td align="center" style="padding-top:26px">
            <table ${TABLE}><tr>
              <td align="center" bgcolor="#F5B266" style="background:#F5B266;border-radius:16px;border-bottom:5px solid #A0682A">
                <a class="button" href="${escape(links.button)}" style="display:block;padding:15px 20px;${FONT};font-size:16px;line-height:22px;font-weight:700;color:#33200A;text-decoration:none">${escape(email.button)} &rarr;</a>
              </td>
            </tr></table>
          </td></tr>
        </table>
      </td></tr>${guideBlock(template)}${features}
      ${GAP}
      <tr><td class="quote pad" style="background:#FBE7CB;border-radius:28px;border-bottom:5px solid #E6C595;padding:20px 32px 20px 24px">
        <table ${TABLE}><tr>
          <td width="64" valign="middle">${picture(image("kiki/ready"), 64, 64, "", "border-radius:18px")}</td>
          <td valign="middle" style="padding-left:16px;${FONT}">
            <p class="ink" style="margin:0;font-size:14px;line-height:20px;font-weight:700;color:#193A32">Tips dari Kiki</p>
            <p class="ink" style="margin:3px 0 0;font-size:14px;line-height:22px;color:#193A32">${escape(email.tip)}</p>
          </td>
        </tr></table>
      </td></tr>
      <tr><td align="center" class="muted" style="padding:28px 16px 0;${FONT};font-size:12px;line-height:20px;color:#5B6F68">
        <p class="ink" style="margin:0;font-size:15px;line-height:22px;font-weight:700;color:#193A32">Hari ini cukup. Besok tetap aman.</p>
        <p style="margin:12px 0 0;font-size:13px">${footer.map(([label, url]) => `<a class="link" href="${escape(url)}" style="color:#24765E;font-weight:600;text-decoration:none">${label}</a>`).join(" &nbsp;·&nbsp; ")}</p>
        <p style="margin:16px 0 0">${reason} Jatahin tidak pernah meminta password, PIN, atau OTP.</p>
        <p style="margin:8px 0 0"><a class="link" href="${escape(links.unsubscribe)}" style="color:#24765E">Berhenti menerima email</a> &nbsp;·&nbsp; <a class="link" href="${escape(links.privacy)}" style="color:#24765E">Kebijakan Privasi</a></p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
  const guide = email.guide && emailGuides[email.guide];
  const text = [
    heading, "", ...paragraphs.flatMap((part) => [part, ""]), `${email.button}: ${links.button}`, "",
    ...(guide ? [guide.title, ...(guide.type === "contoh"
      ? [`${guide.amount} ${guide.unit}`, ...guide.facts.map(([label, value]) => `${label}: ${value}`)]
      : guide.steps.map(([step, note], index) => `${index + 1}. ${step}. ${note}`)), ""] : []),
    ...email.highlights.map((key) => `- ${highlights[key][0]}: ${highlights[key][1]}`), ...(email.highlights.length ? [""] : []),
    `Tips dari Kiki: ${email.tip}`, "", "Hari ini cukup. Besok tetap aman.", "", reason, `Berhenti menerima email: ${links.unsubscribe}`,
  ].join("\n");
  return { html, text };
}
