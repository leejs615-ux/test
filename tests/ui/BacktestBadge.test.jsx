import { it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import BacktestBadge from '../../src/components/BacktestBadge.jsx';

it('labels the badge as the no-assumption model', () => {
  render(<BacktestBadge backtest={{ coverage90: 0.87, samples: 18 }} />);
  expect(screen.getByText(/가정 없음 모델/)).toBeTruthy();
});
