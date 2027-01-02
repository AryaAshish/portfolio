import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react';
import styles from './Writing.module.css';

type TableElement = ReactElement<{ children?: ReactNode; role?: string; scope?: string }>;
const elements = (children: ReactNode): TableElement[] => Children.toArray(children).filter(isValidElement) as TableElement[];

function textOf(children: ReactNode): string {
  return Children.toArray(children).map(child => isValidElement<{ children?: ReactNode }>(child)
    ? textOf(child.props.children) : String(child)).join('');
}

/** Keep comparison tables scrollable; stack evidence/prose rows at narrow widths. */
export function ArticleTable({ children }: { children?: ReactNode }) {
  const sections = elements(children);
  const headings = elements(elements(sections.find(section => section.type === 'thead')?.props.children)[0]?.props.children)
    .map(cell => textOf(cell.props.children).trim());
  const body = sections.find(section => section.type === 'tbody');
  const hasProse = elements(body?.props.children).some(row => elements(row.props.children)
    .some(cell => textOf(cell.props.children).length >= 80));
  const stacked = headings.every(Boolean) && (headings.length === 2 || hasProse);

  return <div className={`${styles.tableScroll}${stacked ? ` ${styles.tableStack}` : ''}`} role="region" aria-label="Article table" tabIndex={0}>
    <table role="table">
      {sections.map(section => cloneElement(section, { role: 'rowgroup' },
        elements(section.props.children).map(row => cloneElement(row, { role: 'row' },
          elements(row.props.children).map((cell, index) => {
            const header = section.type === 'thead';
            return cloneElement(cell, { role: header ? 'columnheader' : 'cell', ...(header ? { scope: 'col' } : {}) },
              !header && stacked ? <><span className={styles.tableLabel} aria-hidden="true">{headings[index]}</span>{cell.props.children}</> : cell.props.children);
          })
        ))
      ))}
    </table>
  </div>;
}
