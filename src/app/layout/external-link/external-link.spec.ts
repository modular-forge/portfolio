import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ExternalLink, NEW_TAB_NOTE_ID } from './external-link';

@Component({
  imports: [ExternalLink],
  template: `<a appExternalLink href="https://github.com/modular-forge">GitHub</a>`,
})
class Host {}

describe('ExternalLink', () => {
  it('opens the link in a new tab, isolated, and points at the new-tab note', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const link = (fixture.nativeElement as HTMLElement).querySelector('a')!;

    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.getAttribute('aria-describedby')).toBe(NEW_TAB_NOTE_ID);
    expect(link.textContent).toBe('GitHub');
  });
});
