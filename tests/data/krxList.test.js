import { describe, it, expect } from 'vitest';
import { parseKindHtml } from '../../server/data/krxList.js';

// KIND 상장법인목록 다운로드(HTML 표) 형식
const html = `<html><head><meta http-equiv="Content-Type" content="application/vnd.ms-excel;charset=euc-kr"></head><body>
<table border="1">
<tr><th>회사명</th><th>종목코드</th><th>업종</th><th>주요제품</th><th>상장일</th></tr>
<tr><td>삼성전자</td><td style="mso-number-format:'\\@';">005930</td><td>통신 및 방송 장비 제조업</td><td>IM</td><td>1975-06-11</td></tr>
<tr><td>NAVER</td><td>35420</td><td>서비스업</td><td>포털</td><td>2008-11-28</td></tr>
<tr><td>  카카오 &amp; 계열  </td><td>035720</td><td>x</td><td>y</td><td>z</td></tr>
<tr><td>잘못된행</td><td>ABC</td><td></td><td></td><td></td></tr>
</table></body></html>`;

describe('parseKindHtml', () => {
  it('extracts code/name, zero-pads codes, decodes entities, skips bad rows', () => {
    expect(parseKindHtml(html, 'KOSPI')).toEqual([
      { code: '005930', name: '삼성전자', market: 'KOSPI' },
      { code: '035420', name: 'NAVER', market: 'KOSPI' },
      { code: '035720', name: '카카오 & 계열', market: 'KOSPI' },
    ]);
  });

  it('throws when the header is not found', () => {
    expect(() => parseKindHtml('<html>Access Denied</html>', 'KOSPI')).toThrow(/형식/);
  });
});
