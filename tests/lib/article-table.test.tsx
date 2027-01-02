import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ArticleTable } from '../../app/blog/ArticleTable';

const renderTable = (markdown: string) => render(<ReactMarkdown remarkPlugins={[remarkGfm]} components={{ table: ArticleTable }}>{markdown}</ReactMarkdown>);

describe('article table rendering', () => {
  it('preserves header and cell roles and labels prose columns without repeating them to assistive technology', () => {
    const prose = 'A sufficiently detailed explanation that contains many words and should remain fully readable within the phone viewport.';
    const { container, getAllByRole } = renderTable(`| **Claim** | Evidence | Type |\n|---|---|---|\n| A claim | ${prose} | Measured |`);
    expect(getAllByRole('columnheader').map(header => header.textContent)).toEqual(['Claim', 'Evidence', 'Type']);
    expect(getAllByRole('columnheader').every(header => header.getAttribute('scope') === 'col')).toBe(true);
    expect(getAllByRole('cell')).toHaveLength(3);
    expect(Array.from(container.querySelectorAll('td span[aria-hidden=true]')).map(node => node.textContent)).toEqual(['Claim', 'Evidence', 'Type']);
    expect(getAllByRole('cell')[1].textContent).toContain(prose);
  });

  it('keeps comparison tables with short values as columns', () => {
    const { container, getAllByRole } = renderTable('| Method | Score A | Score B |\n|---|---:|---:|\n| Direct | 12 | 20 |');
    expect(getAllByRole('cell')).toHaveLength(3);
    expect(container.querySelectorAll('td span[aria-hidden=true]')).toHaveLength(0);
  });

  it('does not invent labels for an empty header', () => {
    const { container } = renderTable('| | Result |\n|---|---|\n| A | 12 |');
    expect(container.querySelectorAll('td span[aria-hidden=true]')).toHaveLength(0);
  });
});
