import { describe, expect, it } from 'vitest';
import { editionsForPeriod, periodFor, publicRadarPath, dailyEditionPath } from '../../app/ai-radar/periods';
import type { Edition } from '../../app/ai-radar/editions';

const issue = (date: string): Edition => ({ date, theme:'Fixture', summary:'Fixture only', stories:[] });
const fixture = ['2026-12-27','2026-12-28','2027-01-02','2027-01-03','2027-01-04','2027-01-31','2027-02-01'].map(issue);

describe('AI Radar periods', ()=>{
  it('includes both Monday and Sunday across year boundaries', ()=>{
    expect(periodFor('2027-01-02','week')).toEqual({start:'2026-12-28',end:'2027-01-03'});
    expect(editionsForPeriod(fixture,'2027-01-02','week').map(x=>x.date)).toEqual(['2026-12-28','2027-01-02','2027-01-03']);
  });
  it('uses calendar month boundaries including leap years', ()=>{
    expect(periodFor('2028-02-10','month')).toEqual({start:'2028-02-01',end:'2028-02-29'});
    expect(periodFor('2027-02-10','month')).toEqual({start:'2027-02-01',end:'2027-02-28'});
    expect(editionsForPeriod(fixture,'2027-01-02','month').map(x=>x.date)).toEqual(['2027-01-02','2027-01-03','2027-01-04','2027-01-31']);
  });
  it('never manufactures missing dates or news', ()=>{
    expect(editionsForPeriod(fixture,'2027-01-01','day')).toEqual([]);
    expect(editionsForPeriod([], '2027-01-02','month')).toEqual([]);
  });
  it('gives the latest issue one canonical URL and retains stable dated URLs', ()=>{
    expect(publicRadarPath('2027-01-02','2027-01-02')).toBe('/ai-radar');
    expect(publicRadarPath('2027-01-02','2027-01-03')).toBe(dailyEditionPath('2027-01-02'));
  });
});
