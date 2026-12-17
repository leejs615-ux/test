export const DISCLAIMER_TEXT = '본 결과는 통계적 시뮬레이션이며 투자 권유가 아닙니다.';

export default function Disclaimer() {
  return (
    <footer className="disclaimer" role="note">
      {DISCLAIMER_TEXT}
    </footer>
  );
}
