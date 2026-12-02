import { Directive } from '@angular/core';

/** `id` of the hidden "opens in a new tab" text in the shell (`app.html`). */
export const NEW_TAB_NOTE_ID = 'new-tab-note';

/**
 * A link to another site: it opens in a new tab so the portfolio stays open, the opened page gets
 * no handle on this tab and no referrer, and assistive technology hears that a new tab opens (the
 * shared, localized note in the shell). Put it on every link whose destination is another site;
 * never on internal links or `mailto:`.
 */
@Directive({
  selector: 'a[appExternalLink]',
  host: {
    target: '_blank',
    rel: 'noopener noreferrer',
    'aria-describedby': NEW_TAB_NOTE_ID,
  },
})
export class ExternalLink {}
