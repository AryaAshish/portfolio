import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import RadarPage from '../../app/ai-radar/page';

vi.mock('../../app/ai-radar/editions', () => {
  const story = { category: 'Testing', title: 'First signal', change: 'First report.', take: 'Editorial note.', source: 'Source', url: 'https://example.com/release' };
  const second = { ...story, title: 'Second signal from same source' };
  return { editions: [
    { date: '2027-01-03', theme: 'Repeated signal', summary: 'Fixture only.', stories: [story, second] },
    { date: '2027-01-02', theme: 'Original signal', summary: 'Fixture only.', stories: [story, second] },
  ] };
});

describe('AI Radar period rendering', () => {
  it('keeps every published date and its matching sidebar/edition link even when every signal repeats', () => {
    const html = renderToStaticMarkup(<RadarPage searchParams={{ date:'2027-01-03', view:'week' }} />);
    const doc = new DOMParser().parseFromString(html,'text/html');
    const duplicateDate = doc.getElementById('edition-2027-01-03');
    expect(duplicateDate).not.toBeNull();
    expect(duplicateDate?.textContent).toContain('No additional distinct signals in this recap; read the full edition.');
    expect(duplicateDate?.querySelector('a')?.getAttribute('href')).toBe('/ai-radar?date=2027-01-03');
    expect(doc.querySelector('a[href="#edition-2027-01-03"]')).not.toBeNull();
    expect(doc.getElementById('edition-2027-01-02')?.querySelectorAll('li')).toHaveLength(2);
    expect(doc.getElementById('edition-2027-01-03')?.querySelectorAll('li')).toHaveLength(0);
    expect(doc.body.textContent).toContain('2 signals · 2 editions available');
  });

  it('renders different daily stories from the same source separately', () => {
    const html = renderToStaticMarkup(<RadarPage searchParams={{ date:'2027-01-02', view:'day' }} />);
    const doc = new DOMParser().parseFromString(html,'text/html');
    expect(doc.querySelectorAll('article[id^="story-"]')).toHaveLength(2);
    expect(doc.getElementById('story-2')?.textContent).toContain('Second signal from same source');
  });
});
