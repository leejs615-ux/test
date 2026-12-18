import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import ScenarioCards from '../../src/components/ScenarioCards.jsx';
import Disclaimer, { DISCLAIMER_TEXT } from '../../src/components/Disclaimer.jsx';

afterEach(cleanup);

const scenarios = [
  { key: 'bear', label: '약세', probability: 0.2, low: 60000, median: 63000, high: 66000, assumptions: ['하위 20% 경로'] },
  { key: 'base', label: '기본', probability: 0.6, low: 66000, median: 72000, high: 79000, assumptions: ['중간 60% 경로'] },
  { key: 'bull', label: '강세', probability: 0.2, low: 79000, median: 83000, high: 87000, assumptions: ['상위 20% 경로'] },
];

describe('ScenarioCards', () => {
  it('renders three scenarios with probabilities and change vs last close', () => {
    render(<ScenarioCards scenarios={scenarios} lastClose={72000} />);
    for (const t of ['약세', '기본', '강세']) expect(screen.getByText(t)).toBeTruthy();
    expect(screen.getAllByText('확률 20%')).toHaveLength(2);
    expect(screen.getByText('확률 60%')).toBeTruthy();
    expect(screen.getByText('60,000원 ~ 66,000원')).toBeTruthy();
    expect(screen.getByText('-12.5%')).toBeTruthy();
  });
});

describe('Disclaimer', () => {
  it('shows exact text', () => {
    render(<Disclaimer />);
    expect(DISCLAIMER_TEXT).toBe('본 결과는 통계적 시뮬레이션이며 투자 권유가 아닙니다.');
    expect(screen.getByText(DISCLAIMER_TEXT)).toBeTruthy();
  });
});
