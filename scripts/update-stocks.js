// KRX KIND에서 코스피·코스닥 전체 상장 종목 목록을 받아 server/data/krx-stocks.json 으로 저장
// 사용: npm run update-stocks   (DATA_PROVIDER=naver 일 때 검색 목록으로 쓰임)
import { writeFileSync } from 'node:fs';
import { parseKindHtml } from '../server/data/krxList.js';

const MARKETS = [
  ['stockMkt', 'KOSPI'],
  ['kosdaqMkt', 'KOSDAQ'],
];
const all = [];
for (const [type, market] of MARKETS) {
  const res = await fetch(`https://kind.krx.co.kr/corpgeneral/corpList.do?method=download&marketType=${type}`, {
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`KIND ${market} 응답 ${res.status}`);
  const html = new TextDecoder('euc-kr').decode(await res.arrayBuffer());
  const list = parseKindHtml(html, market);
  console.log(`${market}: ${list.length}종목`);
  all.push(...list);
}
all.sort((a, b) => a.code.localeCompare(b.code));
writeFileSync(new URL('../server/data/krx-stocks.json', import.meta.url), JSON.stringify(all, null, 0));
console.log(`저장: server/data/krx-stocks.json (${all.length}종목)`);
