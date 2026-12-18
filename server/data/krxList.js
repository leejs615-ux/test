// KIND(kind.krx.co.kr) 상장법인목록 다운로드 HTML 표 파싱
const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' };
const text = (cell) =>
  cell
    .replace(/<[^>]+>/g, '')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => ENTITIES[m])
    .trim();

export function parseKindHtml(html, market) {
  const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) =>
    [...m[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => text(c[1])),
  );
  const header = rows.find((r) => r.includes('회사명') && r.includes('종목코드'));
  if (!header) throw new Error('KIND 목록 형식이 아닙니다 (차단되었거나 형식이 바뀜)');
  const iName = header.indexOf('회사명');
  const iCode = header.indexOf('종목코드');
  const out = [];
  for (const r of rows.slice(rows.indexOf(header) + 1)) {
    const code = (r[iCode] ?? '').trim();
    if (!/^\d{1,6}$/.test(code) || !r[iName]) continue;
    out.push({ code: code.padStart(6, '0'), name: r[iName], market });
  }
  return out;
}
