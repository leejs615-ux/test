# 종목 미래 시나리오 시스템 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 코스피·코스닥 종목의 미래 가격 분포를 몬테카를로로 시뮬레이션해 팬 차트, 강세/기본/약세 시나리오, 백테스트 적중률을 보여주는 웹앱.

**Architecture:** 순수 함수 통계 모듈(`server/model/`)이 핵심이고, Express가 데이터 공급자(naver | fixture)에서 일봉을 받아 모델을 돌려 JSON으로 응답한다. React(Vite) 단일 페이지가 이를 그린다.

**Tech Stack:** Node 22 (ESM), Express 4, React 18 + Vite 5, Chart.js 4 + react-chartjs-2, Vitest, supertest.

**Spec:** `docs/superpowers/specs/2026-12-17-stock-scenario-design.md`

## Global Constraints
- 모든 JS는 ESM (`"type": "module"`), 루트 단일 `package.json`.
- 데이터 공급자는 env `DATA_PROVIDER` = `naver` | `fixture` (기본 `fixture`, 테스트는 항상 `fixture`).
- 기간: 1개월=21, 3개월=63, 6개월=126 거래일.
- 추정 창 기본 252거래일, 최소 60거래일 (미만이면 오류).
- 경로 수 기본 5,000, 시드 고정 가능.
- 백분위 밴드: 5/25/50/75/95. 시나리오: 하위 20% 약세, 20–80% 기본, 상위 20% 강세 (확률 20/60/20).
- 백테스트 지표: 90% 구간(5–95) 커버리지.
- 화면에 "본 결과는 통계적 시뮬레이션이며 투자 권유가 아닙니다." 상시 표시.
- 환율·금리 슬라이더: 민감도 데이터 없으면 비활성 + "데이터 부족으로 비활성" 안내.

## Review Focus
1. 상장 60거래일 미만 종목 → 400 `{error:"INSUFFICIENT_HISTORY"}`, UI에 메시지. (Task 5)
2. 거래정지 등으로 종가 0/누락 → 제거되어 NaN 없음. (Task 1)
3. 종목과 지수의 거래일 불일치 → 날짜 기준 교집합 정렬 후 베타 계산. (Task 1)
4. 극단 슬라이더(지수 -50%) → 모든 시뮬레이션 가격 > 0. (Task 2)
5. 없는 종목코드 → 404 `{error:"UNKNOWN_CODE"}`. (Task 5)

---

### Task 1: 프로젝트 골격 + 통계 함수

**Files:**
- Create: `package.json`, `vitest.config.js`, `server/model/stats.js`
- Test: `tests/model/stats.test.js`

**Interfaces:**
- Produces:
  - `cleanSeries(bars: {date:string, close:number}[]) => bars` (close>0, 유한값만, 날짜 오름차순)
  - `logReturns(closes: number[]) => number[]`
  - `meanStd(xs: number[]) => {mean, std}` (표본 표준편차, n-1)
  - `alignByDate(a: bars, b: bars) => {a: number[], b: number[]}` 공통 날짜 종가
  - `regressBeta(y: number[], x: number[]) => {alpha, beta, residStd}` OLS

- [ ] **Step 1: 테스트 작성** — `logReturns([100,110,99])` ≈ `[ln1.1, ln0.9]`; `meanStd([1,2,3])` = `{mean:2,std:1}`; `cleanSeries`가 close 0·NaN 행 제거; `alignByDate`가 한쪽에만 있는 날짜 제외; `y=2x+0.001` 데이터에서 `beta≈2, alpha≈0.001, residStd≈0` (toBeCloseTo 6).
- [ ] **Step 2:** `npx vitest run tests/model/stats.test.js` → FAIL(모듈 없음)
- [ ] **Step 3:** `package.json` 작성(scripts: `dev` = concurrently server+vite, `server` = `node server/app.js`, `test` = `vitest run`, `build` = `vite build`), 의존성 설치, `stats.js` 구현.
- [ ] **Step 4:** 테스트 PASS
- [ ] **Step 5:** commit `통계 함수와 프로젝트 골격`

### Task 2: 몬테카를로 시뮬레이션

**Files:**
- Create: `server/model/rng.js`, `server/model/simulate.js`
- Test: `tests/model/simulate.test.js`

**Interfaces:**
- Consumes: Task 1
- Produces:
  - `createRng(seed:number) => () => number` (mulberry32) + `normal(rng) => number` (Box–Muller)
  - `simulate({ s0, drift, vol, days, paths=5000, seed=42 }) => { bands: {p5,p25,p50,p75,p95}[] /*길이 days+1, 0일=s0*/, terminal: number[] }`
    `drift`, `vol`은 일간 로그수익 기준; 스텝마다 `S *= exp(drift - vol²/2 + vol·z)`... 단 drift는 이미 로그 기대값이면 `exp(drift + vol·z)` 사용 — **로그 기대값 규약으로 통일**(호출자가 로그수익 평균을 넘김).
  - `percentile(sorted:number[], p:number) => number` (선형보간)

- [ ] **Step 1: 테스트** — 같은 seed 두 번 → 동일 결과; `vol=0, drift=0` → 모든 밴드 = s0; `drift=0.001, vol=0.02, days=63, paths=20000` → `median(terminal)/s0` ≈ `exp(0.063)` (상대오차 2%); `drift=ln(0.5)/21, vol=0.05` → `min(terminal) > 0`; 밴드 단조 `p5≤p25≤p50≤p75≤p95`.
- [ ] **Step 2:** FAIL 확인
- [ ] **Step 3:** 구현
- [ ] **Step 4:** PASS
- [ ] **Step 5:** commit `몬테카를로 시뮬레이션`

### Task 3: 시나리오 구성 + 백테스트

**Files:**
- Create: `server/model/scenario.js`, `server/model/backtest.js`
- Test: `tests/model/scenario.test.js`, `tests/model/backtest.test.js`

**Interfaces:**
- Consumes: Task 1, 2
- Produces:
  - `estimate(stockBars, indexBars, window=252) => { mu, sigma, alpha, beta, residStd, n }`; `n<60`이면 `Error` with `code='INSUFFICIENT_HISTORY'`
  - `runScenario({ stockBars, indexBars, horizonDays, conditions: { indexChangePct?: number }, paths?, seed? }) => { lastClose, lastDate, params, bands, scenarios: [{key:'bear'|'base'|'bull', label:'약세'|'기본'|'강세', probability:0.2|0.6|0.2, low, median, high, assumptions: string[]}], conditional: boolean }`
    - `indexChangePct` 있으면 일간 drift = `(beta·ln(1+m) + alpha·T)/T`, vol = `residStd`; 없으면 drift=`mu`, vol=`sigma`
    - 약세 = terminal 0–20 백분위 구간(low=p0? → **p5**, median=p10, high=p20), 기본 = p20/p50/p80, 강세 = p80/p90/p95
    - assumptions 예: `"코스피 +5.0% 가정"`, `"베타 1.23"`, `"과거 252일 변동성 연 34%"`
  - `backtest({ stockBars, indexBars, horizonDays, step=21, window=252, paths=1000 }) => { coverage90: number|null, samples: number }` — 롤링 시점 t마다 t 이전 데이터로 무조건부 시뮬레이션, 실제 t+horizon 종가가 [p5,p95] 안이면 hit. 샘플 0이면 `coverage90:null`.

- [ ] **Step 1: 테스트** — fixture 생성기(테스트 헬퍼 `tests/helpers/synth.js`: seed로 GBM 일봉 + 지수 생성, 종목 = 1.5×지수 + 잡음)로: `estimate`의 beta ≈ 1.5 (±0.15); 59일 데이터 → `INSUFFICIENT_HISTORY`; `runScenario` 결과 3개 시나리오 순서 bear/base/bull, `bear.high ≤ base.median ≤ bull.low`, 확률 합 1; `indexChangePct:0.10`의 base.median > `indexChangePct:-0.10`의 base.median; GBM 합성 데이터 backtest `coverage90` ∈ [0.75, 1.0].
- [ ] **Step 2:** FAIL
- [ ] **Step 3:** 구현
- [ ] **Step 4:** PASS
- [ ] **Step 5:** commit `시나리오 구성과 백테스트`

### Task 4: 데이터 공급자

**Files:**
- Create: `server/data/index.js`, `server/data/fixture.js`, `server/data/naver.js`, `server/data/stocks.json`, `scripts/make-fixtures.js`, `server/data/fixtures/*.json`
- Test: `tests/data/providers.test.js`

**Interfaces:**
- Produces:
  - `getProvider(name = process.env.DATA_PROVIDER ?? 'fixture') => { history(code:string, days:number): Promise<bars>, indexHistory(market:'KOSPI'|'KOSDAQ', days): Promise<bars> }`
  - `searchStocks(q:string, limit=20) => {code, name, market}[]` — `stocks.json`에서 이름 부분일치·코드 접두 일치
  - `findStock(code) => {code,name,market} | undefined`
  - naver: `https://fchart.stock.naver.com/sise.nhn?symbol={code}&timeframe=day&count={days}&requestType=0` XML의 `<item data="YYYYMMDD|시|고|저|종|거래량"/>` 파싱 (지수 symbol `KOSPI`/`KOSDAQ`). `parseNaverXml(xml) => bars` 를 export.
  - fixture: `stocks.json`의 대표 종목(005930 삼성전자, 000660 SK하이닉스, 035420 NAVER, 247540 에코프로비엠, 086520 에코프로, 091990 셀트리온헬스케어 대신 068270 셀트리온 등 ~10개) + 지수에 대해 `make-fixtures.js`가 시드 고정 합성 500일 데이터 생성. 신규상장 케이스용 `999990 테스트신규상장` 40일 데이터 포함.

- [ ] **Step 1: 테스트** — `parseNaverXml` 샘플 문자열 2행 → 날짜 `2026-12-16` 형식·종가 숫자; `searchStocks('삼성')`에 005930 포함; `searchStocks('0059')` 코드 접두; fixture `history('005930',300)` 길이 300, 날짜 오름차순.
- [ ] **Step 2:** FAIL
- [ ] **Step 3:** 구현 + `node scripts/make-fixtures.js` 실행해 fixture 커밋
- [ ] **Step 4:** PASS
- [ ] **Step 5:** commit `데이터 공급자(fixture, naver)`

### Task 5: Express API

**Files:**
- Create: `server/app.js` (listen), `server/createApp.js` (app 팩토리), `server/routes/api.js`
- Test: `tests/server/api.test.js` (supertest)

**Interfaces:**
- Consumes: Task 3, 4
- Produces (README의 `VITE_API_BASE_URL=http://localhost:3000/api` 유지, 포트 `PORT` 기본 3000):
  - `GET /api/stocks/search?q=` → `{ results: [...] }`
  - `GET /api/stocks/:code/history?days=252` → `{ code, name, market, bars }`
  - `POST /api/scenario` body `{ code, horizon: '1M'|'3M'|'6M', conditions?: { indexChangePct?: number } }` → `runScenario` 결과 + `{ stock:{code,name,market}, history: bars(최근 252), backtest, sensitivities: { fx: null, rate: null } }`
  - 오류: 없는 코드 404 `{error:'UNKNOWN_CODE'}`; 잘못된 horizon/`indexChangePct`가 [-0.5, 0.5] 밖 → 400 `{error:'BAD_REQUEST'}`; 이력 부족 400 `{error:'INSUFFICIENT_HISTORY'}`; 공급자 실패 502 `{error:'DATA_UNAVAILABLE'}`

- [ ] **Step 1: 테스트** — 위 응답 각각 (005930 정상, 000000 → 404, 999990 → INSUFFICIENT_HISTORY, horizon '2Y' → 400, indexChangePct 0.9 → 400), 정상 응답의 `scenarios.length===3`, `backtest.coverage90` 숫자.
- [ ] **Step 2:** FAIL
- [ ] **Step 3:** 구현 (backtest는 `paths=1000`으로 응답시간 억제)
- [ ] **Step 4:** PASS
- [ ] **Step 5:** commit `시나리오 API`

### Task 6: React 화면

**Files:**
- Create: `index.html`, `vite.config.js` (`/api` → `http://localhost:3000` 프록시), `src/main.jsx`, `src/App.jsx`, `src/services/api.js`, `src/components/{StockSearch,HorizonTabs,FanChart,ScenarioCards,ConditionSliders,Disclaimer,BacktestBadge}.jsx`, `src/styles/app.css`
- Test: `tests/ui/ScenarioCards.test.jsx` (Vitest + @testing-library/react, jsdom)

**Interfaces:**
- Consumes: Task 5 응답 형태
- Produces: 화면
  - 상단: 검색(250ms 디바운스, 결과 드롭다운) · 기간 탭 1개월/3개월/6개월 (기본 3개월)
  - FanChart: 과거 종가 선 + 미래 p5–p95 옅은 밴드, p25–p75 진한 밴드, p50 점선
  - ScenarioCards: 약세/기본/강세 카드 — 확률 %, 가격 범위 `low ~ high`, 중앙값, 현재가 대비 %, assumptions 목록
  - ConditionSliders: 지수 변화 -30%~+30% (기본 "가정 없음" 체크), 슬라이더 놓으면 재요청; 환율·금리 슬라이더는 `sensitivities`가 null이면 disabled + "데이터 부족으로 비활성"
  - BacktestBadge: "과거 적중률(90% 구간): 87% · 표본 18회", null이면 "표본 부족"
  - 오류: `INSUFFICIENT_HISTORY` → "상장 기간이 짧아 시나리오를 만들 수 없습니다."
  - Disclaimer 상시 하단 고정(문구는 Global Constraints)

- [ ] **Step 1: 테스트** — ScenarioCards에 샘플 props → "약세","기본","강세" 및 "20%","60%" 표시; Disclaimer 문구 정확 일치.
- [ ] **Step 2:** FAIL
- [ ] **Step 3:** 구현
- [ ] **Step 4:** `npm test` 전체 PASS, `npm run build` 성공, Playwright로 dev 서버 띄워 005930 3개월 화면 스크린샷 확인
- [ ] **Step 5:** commit `시나리오 화면`

### Task 7: README 갱신

**Files:** Modify `README.md`, `.env.example` (`DATA_PROVIDER=fixture`, `PORT=3000` 추가)

- [ ] **Step 1:** README에 "종목 미래 시나리오" 섹션: 사용법, 모델 설명(GBM·베타·백테스트), 한계와 고지, `DATA_PROVIDER=naver`로 실데이터 사용법. 실제 존재하지 않는 프로젝트 구조 트리를 현재 구조로 교체.
- [ ] **Step 2:** commit `README 갱신`
