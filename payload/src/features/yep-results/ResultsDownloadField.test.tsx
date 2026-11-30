// eslint-disable-next-line @typescript-eslint/no-unused-vars
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('@payloadcms/ui', () => ({ useDocumentInfo: vi.fn() }));

const { useDocumentInfo } = await import('@payloadcms/ui');
const { ResultsDownloadField } = await import('./ResultsDownloadField');

describe('ResultsDownloadField', () => {
  it("links to the saved poll's results download", () => {
    vi.mocked(useDocumentInfo).mockReturnValue({ id: 2 } as never);
    render(<ResultsDownloadField />);

    const link = screen.getByRole('link', { name: 'Download results (CSV)' });
    expect(link).toHaveAttribute('href', '/api/year-end-polls/2/results');
    expect(link).toHaveAttribute('download');
  });

  it('shows nothing on a poll that has not been saved yet', () => {
    vi.mocked(useDocumentInfo).mockReturnValue({ id: undefined } as never);
    const { container } = render(<ResultsDownloadField />);

    expect(container).toBeEmptyDOMElement();
  });
});
