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
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx
│   │   ├── IndexCard.jsx
│   │   ├── Chart.jsx
│   │   └── Header.jsx
│   ├── services/
│   │   ├── api.js
│   │   └── kis-api.js
│   ├── styles/
│   │   └── dashboard.css
│   ├── App.jsx
│   └── main.jsx
├── server/
│   ├── routes/
│   │   └── api.js
│   ├── controllers/
│   │   └── dataController.js
│   └── app.js
├── vite.config.js
├── package.json
└── .env
```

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
