# 한국 경제 대시보드 (Korean Economic Dashboard)

코스피(KOSPI), 코스닥(KOSDAQ), 환율, 유가 등의 실시간 경제 지표를 한눈에 확인할 수 있는 대시보드입니다.

## 기능

- 📈 **KOSPI (코스피)**: 한국 종합주가지수 실시간 정보
- 📊 **KOSDAQ (코스닥)**: 한국 기술주 지수 실시간 정보
- 💱 **환율**: USD/KRW 환율 정보
- 🛢️ **유가**: 국제유가(WTI, Brent) 정보
- 📱 반응형 디자인
- 🔄 실시간 데이터 업데이트

## 기술 스택

- **Frontend**: React 18 + Vite
- **Chart**: Chart.js
- **API 통신**: Axios
- **Backend**: Node.js/Express
- **Data Source**: 한국투자증권 API, 네이버 증권 API

## 설치

```bash
# 저장소 클론
git clone https://github.com/leejs615-ux/test.git
cd test

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env
# .env 파일에 API 키 입력
```

## 실행

```bash
# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build

# 프로덕션 서버 실행
npm start
```

## 한국투자증권 API 설정

1. [한국투자증권 OpenAPI](https://partners.koreainvestment.com/) 접속
2. API 키 발급 (KIS_API_KEY, KIS_APP_SECRET, KIS_APP_NUMBER)
3. `.env` 파일에 입력

### 사용 가능한 종목코드

- KOSPI 200: 0000200
- KOSDAQ 150: 0001130
- USD/KRW: USDKRW=X
- WTI Crude Oil: WTIOIL
- Brent Crude Oil: BRENTOIL

## 프로젝트 구조

```
test/
├── server/
│   ├── app.js              # 서버 실행 (PORT, 기본 3000)
│   ├── createApp.js        # Express 앱
│   ├── routes/api.js       # /api 라우트
│   ├── model/              # 통계·시뮬레이션·시나리오·백테스트 (순수 함수)
│   └── data/               # 데이터 공급자(fixture, naver), 종목 목록, 샘플 데이터
├── src/                    # React 화면
├── scripts/make-fixtures.js
├── tests/                  # Vitest
└── docs/superpowers/       # 설계·구현 계획
```

## 종목 미래 시나리오

코스피·코스닥 종목의 미래 가격을 **하나의 예측값이 아니라 확률 범위**로 보여줍니다.

```bash
npm install
npm run dev          # API(3000) + 화면(5173) 동시 실행 → http://localhost:5173
npm test             # 테스트
```

### 화면
- 종목 검색(이름/코드) → 기간 1·3·6개월 선택
- **팬 차트**: 과거 종가 + 미래 가격의 50%·90% 구간과 중앙값
- **시나리오 카드**: 약세(하위 20%) / 기본(중간 60%) / 강세(상위 20%)의 가격 범위·중앙값·전제
- **조건 가정**: 기간 내 코스피/코스닥 변화율을 가정하면 베타로 다시 계산
- **과거 적중률**: 같은 방법을 과거 시점에 적용했을 때 실제 가격이 90% 구간 안에 든 비율

### 모델
1. 최근 252거래일 일간 로그수익률로 평균(μ)·변동성(σ) 추정 (최소 60거래일)
2. 시장 지수 대비 회귀로 베타(β)·잔차 변동성 추정
3. 기하 브라운 운동 몬테카를로 5,000경로
   - 가정 없음: 과거 μ, σ 그대로
   - 지수 변화 m 가정: 기대 로그수익 β·ln(1+m) + α·T, 변동성은 잔차 변동성
4. 기말가 분포의 백분위로 시나리오 구성
5. 21거래일 간격 롤링 백테스트로 90% 구간 커버리지 계산

### 데이터
`.env`의 `DATA_PROVIDER`로 고릅니다.
- `fixture` (기본): `server/data/fixtures/`의 **합성 샘플 데이터** — 실제 시세가 아닙니다. 화면에 "샘플 데이터" 표시가 붙습니다.
- `naver`: 네이버 금융 일봉(무인증, `fchart.stock.naver.com`)

검색 목록:
- `fixture` 모드: `server/data/stocks.json`의 샘플 종목만 (샘플 데이터가 있는 종목)
- `naver` 모드: `npm run update-stocks`로 받은 **코스피·코스닥 전체 상장 종목**(`server/data/krx-stocks.json`).
  KRX KIND(kind.krx.co.kr)에서 받으며, 파일이 없으면 샘플 종목 목록을 씁니다. 신규 상장·상장폐지 반영을 위해 가끔 다시 실행하세요.

### 한계
- 과거 변동성·추세가 이어진다는 가정입니다. 실적 발표, 공시, 급변 이벤트는 반영되지 않습니다.
- 환율·금리 민감도는 데이터 소스가 없어 현재 비활성입니다.
- **본 결과는 통계적 시뮬레이션이며 투자 권유가 아닙니다.**

## 데이터 업데이트 주기

- KOSPI/KOSDAQ: 1분마다
- 환율: 5분마다
- 유가: 10분마다

## 주의사항

- 한국투자증권 API는 가입 후 승인이 필요합니다
- 무료 플랜은 API 호출 제한이 있을 수 있습니다
- 야간거래 시간에는 가격 업데이트가 불가능합니다

## 향후 계획

- [ ] 주식별 상세 차트
- [ ] 포트폴리오 관리 기능
- [ ] 알림 기능
- [ ] 데이터 내보내기 (CSV, Excel)
- [ ] 모바일 앱 개발

## 라이센스

MIT

## 문의

이슈는 GitHub Issues를 통해 등록해주세요.
