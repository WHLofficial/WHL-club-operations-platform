// @vitest-environment jsdom
// 赛季页「同步本赛季赛事」按钮：只对未结算赛季显示，点一次调用自动绑定端点并回显计数。
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SeasonsPage from './SeasonsPage.tsx';

const { apiMock, apiPostMock } = vi.hoisted(() => ({ apiMock: vi.fn(), apiPostMock: vi.fn() }));

vi.mock('../../lib/api.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../lib/api.ts')>();
  return { ...actual, api: apiMock, apiPost: apiPostMock };
});

afterEach(() => {
  cleanup();
  apiMock.mockReset();
  apiPostMock.mockReset();
});

function renderPage(status = 'preparing') {
  apiMock.mockImplementation(async (url: string) => {
    if (url === '/api/seasons/current') {
      return { season: status === 'settled' ? null : { season: 10, status }, window: null, tournaments: [] };
    }
    if (url === '/api/admin/seasons') return { seasons: [{ season: 10, status }] };
    if (url === '/api/admin/tournaments') return { tournaments: [] };
    if (url === '/api/admin/seasons/10/tournaments') return { bindings: [] };
    if (url === '/api/admin/results/queue') return { queue: [], confirmed: [] };
    return {};
  });
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <SeasonsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('赛季页：同步本赛季赛事', () => {
  it('调用 sync-tournaments 并显示新增/已存在计数', async () => {
    apiPostMock.mockResolvedValue({ added: 2, existing: 1, mismatched: [], missingType: [] });
    renderPage();
    fireEvent.click(await screen.findByRole('button', { name: '同步本赛季赛事' }));
    await waitFor(() => expect(apiPostMock).toHaveBeenCalledWith('/api/admin/seasons/10/sync-tournaments', {}));
    expect(await screen.findByText(/新增 2 个，已存在 1 个/)).toBeTruthy();
  });

  it('已结算赛季不显示同步按钮', async () => {
    renderPage('settled');
    await screen.findByText('赛季与赛事绑定');
    expect(screen.queryByRole('button', { name: '同步本赛季赛事' })).toBeNull();
  });
});
