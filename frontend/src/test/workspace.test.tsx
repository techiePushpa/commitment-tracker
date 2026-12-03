import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { WorkspaceProvider, useWorkspace } from '@/components/cadence/workspace';
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
function Probe() {
  const { rows, history, ready, toggleRow, submit } = useWorkspace();
  return <div>{ready && <><span data-testid="kept">{rows.filter(r => r.done).length}</span><span data-testid="records">{history.length}</span><button onClick={() => { const row = rows[0]; if (row) toggleRow(row.id); }}>Tick</button><button onClick={submit}>Submit</button></>}</div>;
}
beforeEach(() => { localStorage.clear(); window.history.replaceState(null, '', '/dashboard'); });
it('keeps trial edits and submissions only in memory and resets on remount', async () => {
  localStorage.setItem('cadence-guest', JSON.stringify({ commitments: [{ name: 'Old guest record', done: true }], history: [] }));
  const fetchSpy = vi.spyOn(globalThis, 'fetch');
  const storageSpy = vi.spyOn(Storage.prototype, 'setItem');
  const first = render(<WorkspaceProvider><Probe /></WorkspaceProvider>);
  await screen.findByText('Tick'); fireEvent.click(screen.getByText('Tick')); fireEvent.click(screen.getByText('Submit'));
  await waitFor(() => expect(screen.getByTestId('records')).toHaveTextContent('1'));
  expect(screen.getByTestId('kept')).toHaveTextContent('1');
  expect(storageSpy).not.toHaveBeenCalled(); expect(fetchSpy).not.toHaveBeenCalled();
  first.unmount(); render(<WorkspaceProvider><Probe /></WorkspaceProvider>);
  await screen.findByText('Tick');
  expect(screen.getByTestId('kept')).toHaveTextContent('0'); expect(screen.getByTestId('records')).toHaveTextContent('0');
  storageSpy.mockRestore(); fetchSpy.mockRestore();
});
