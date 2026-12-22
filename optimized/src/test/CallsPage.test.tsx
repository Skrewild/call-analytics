// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, expect, it } from 'vitest';
import { calls } from '../data/generateCalls';
import { CallsPage } from '../pages/CallsPage';

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});
afterEach(cleanup);

it('puts only a part of the 5,000 rows into the DOM', () => {
  render(<CallsPage />);
  expect(screen.getByText('5000 of 5000')).toBeTruthy();
  expect(screen.getAllByRole('row').length).toBeLessThan(100);
});

it('filters the table by phone', () => {
  render(<CallsPage />);
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: calls[42].phone } });
  expect(screen.getByText(calls[42].phone)).toBeTruthy();
});

it('keeps the flag when the row is hidden and shown again', () => {
  render(<CallsPage />);
  fireEvent.click(screen.getByLabelText('Flag call 1'));
  fireEvent.click(screen.getByRole('button', { name: /^ID/ }));
  expect(screen.queryByLabelText('Flag call 1')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: /^ID/ }));
  expect((screen.getByLabelText('Flag call 1') as HTMLInputElement).checked).toBe(true);
});
