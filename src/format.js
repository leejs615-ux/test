export const won = (v) => `${Math.round(v).toLocaleString('ko-KR')}원`;
export const signedPct = (v, digits = 1) => `${v >= 0 ? '+' : ''}${(v * 100).toFixed(digits)}%`;
