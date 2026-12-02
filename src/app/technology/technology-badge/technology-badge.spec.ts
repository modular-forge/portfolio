import { TestBed } from '@angular/core/testing';
import { TechnologyId } from '../technology';
import { TechnologyBadge } from './technology-badge';

async function render(id: TechnologyId): Promise<HTMLElement> {
  const fixture = TestBed.createComponent(TechnologyBadge);
  fixture.componentRef.setInput('technology', id);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('TechnologyBadge', () => {
  it('shows the technology name as its only text', async () => {
    const badge = await render('github-actions');

    expect(badge.textContent.trim()).toBe('GitHub Actions');
  });

  it('draws the logo in the text colour and hides it from assistive technology', async () => {
    const badge = await render('angular');
    const svg = badge.querySelector('svg')!;

    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('focusable')).toBe('false');
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24');
    expect(svg.querySelector('path')?.getAttribute('d')).toMatch(/^M16\.712/);
    expect(svg.querySelector('title')).toBeNull();
  });

  it('shows only the name of a technology without a logo', async () => {
    const badge = await render('sql-server');

    expect(badge.textContent.trim()).toBe('SQL Server');
    expect(badge.querySelector('svg')).toBeNull();
  });
});
