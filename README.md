# Luxor Hookah Lounge Irving

Mobile-first, no-build replacement for the existing GitHub Pages site at [www.luxorirving.com](https://www.luxorirving.com). It has four primary pages, a working contact page, a custom 404, locally hosted fonts and artwork, canonical URLs, and LocalBusiness structured data. The site works without JavaScript and does not collect personal information.

## Visible routes

| URL | Purpose |
| --- | --- |
| / | Home, business address, and fast call/directions links |
| /about-us | Lounge overview and visit questions; replaces the empty legacy page |
| /location-map | Visit information, a map, and directions |
| /contact-us | Official phone and seating inquiries; fixes a legacy 404 |
| /events | Dated event flyers, lineup, time and event-specific reservations |
| /location-map-frame.html | Existing direct map embed permalink |
| /robots.txt and /sitemap.xml | Search discovery |
| /404.html | Navigation recovery for a mistyped URL |

HTML files keep the same GitHub Pages extensionless routing convention as the prior site. A local server may require the .html suffix unless it enables clean URLs.

## Publish without disturbing the custom domain

1. Start with an up-to-date checkout of https://github.com/luxorirving/luxorirving.github.io. The redesign was prepared against main at commit cc58ded803f48c046585e12c3254c288c80d4765. If main advanced, review the incoming edits before copying these files over.
2. Create a review branch. Unzip the files into the checkout root. Include `CNAME`, `.nojekyll` and all of `assets/`. Do not change GitHub Pages settings, DNS, or the existing `www.luxorirving.com` CNAME.
3. Review the diff, open a pull request and merge after approval. The existing GitHub Pages deployment uses main. Check the Pages deployment result rather than assuming the merge published successfully.
4. Test `https://www.luxorirving.com/` and the three linked extensionless routes on a phone. Test the verified call and directions actions and both hosts' HTTPS behavior. Then verify the sitemap in Search Console and request reindexing for the fixed pages. Roll back by reverting the merge if needed; leave CNAME and DNS in place.

[GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

## Content notes for future edits

- The address and phone match the Irving venue's old site and Maps listing. The Maps link targets the existing place ID. The linked Instagram account is @luxor_irvinghookahlounge.
- Regular hours confirmed by the owner: Sun–Thu 6 pm–3 am and Fri–Sat 6 pm–4 am, with closing times the next morning. The Home and Visit pages and LocalBusiness structured data show the same hours. Call for holiday hours and seating. Update the website, structured data, and Google Business Profile together if hours change.
- There is no verified reservation engine. Call links ask about availability rather than claiming to reserve a table.
- The home mood image is AI-generated illustration, not a photograph of the venue. The DJ mixing-console photo is illustrative stock, not a depiction of an event at Luxor: [Yan Krukau / Pexels](https://www.pexels.com/photo/a-close-up-shot-of-an-audio-mixer-9005509/), [Pexels license](https://www.pexels.com/license/).
- The Anubis mark is a high-resolution recreation of the current [Luxor Irving Instagram profile mark](https://www.instagram.com/luxor_irvinghookahlounge/). The site uses compressed WebP variants, a small PNG favicon and a high-resolution logo in business structured data.
- The homepage features one official Reel after the hero and one archived photo later on. Both use Instagram’s responsive SDK, loaded only when a supported mobile or desktop viewport approaches the first embed. The site does not rehost Instagram media. Very narrow screens, blocked scripts and other past posts use direct Instagram links.
- Maps appears as an embedded Google map only on the Visit page. Directions and phone links work without that embed. Font license files are in `assets/`.

### Updating events

Each holiday event uses a dated flyer and Central Time ISO start/end values, including the next morning. The Home teaser hides each event after its end, then hides itself when none remain. The Events page becomes an archive and hides event-only reservation actions after the cutoff; fresh HTML without JavaScript shows the dates and labels reservations as event-only. Keep the normal venue phone separate from this holiday event line. Add upcoming events only after the organizer or venue owner confirms details and supplies approved media.


### Eventbrite booking links

Publish only date-specific links verified as public on Eventbrite. The recurring Friday/Saturday schedule is independent of the latest listings. For each verified weekend listing, add a card to `[data-dated-bookings]` and use the same public Eventbrite URL on its flyer and reserve button. Set `data-booking-cutoff` to the listing’s exact online sales cutoff (or event end if that is the only verified cutoff) and `data-booking-event-end` to the end of the event, each with the relevant America/Chicago UTC offset. Keep the visible date and both `time` elements in sync. If online reservations close before the event ends, the card changes to a phone option; after closing, the expired card is removed from view. Add a replacement only after verifying the new dates and link.

Until a holiday event’s public Eventbrite URL is verified, link its flyer to the site’s single-event page rather than a draft or preview. To link a live holiday listing, set the flyer and booking CTA to that exact public URL and ensure the same date-specific expiry/fallback rules apply; keep the individual event detail page accessible.


### Permanent Saturday QR

The permanent flyer URL is `https://www.luxorirving.com/saturday` (not an Eventbrite short link). It is a noindex GitHub Pages route and does not need updating or a paid redirect service. The short route reads the live `/events` HTML, not a second event list.

For a new Saturday after confirming the date, venue, actual online booking cutoff and public bookable Eventbrite listing:

1. Update or add the dated Saturday card under `[data-dated-bookings]` in `events.html`. Add `data-saturday-booking` to the verified Saturday card only, and `data-booking-start` to its start `<time>`. Dates must use an explicit Chicago UTC offset (usually `-06:00` in winter and `-05:00` in summer). Leave the offline event end in `data-booking-event-end` and the actual online cutoff in `data-booking-cutoff`.
2. Put the same exact public Eventbrite URL on `[data-booking-flyer]` and `[data-booking-link]` in that card. Don’t mark a draft, Friday, canceled or sold-out event. Once a verified card is no longer bookable, remove its `data-saturday-booking` marker if the online cutoff hasn’t already passed.
3. Verify both the live Saturday card and the permanent URL. The short route chooses the nearest eligible local Saturday, forwards in the same tab, and sends visitors to `/events#weekend-events` if the card is missing, ambiguous, invalid or past cutoff. Do not change the QR destination.


### Optional analytics

The site uses the direct GA4 web stream `G-N0CDYWZTVL`, not Google Tag Manager. Before a visitor allows optional analytics, load no Google Analytics code and save only the visitor's preference. Enhanced measurement is off in the stream. Keep advertising consent denied, Google signals off, ad personalization off, and automatic page views off. The code sends one manual page view with a recognized canonical route and, where available, an allowlisted referral origin. It sends only the fixed event names in `assets/luxor-analytics.js` and never sends a phone number or outbound link as a custom parameter.

The Saturday QR never waits for analytics. With prior consent a handoff is best-effort before navigating; its same-site fallback can be counted once on the Events page. Treat clicks and QR outcomes as interaction counts, not bookings. Keep the privacy page and footer settings accessible; do not add Google Tag Manager, other measurement IDs or tracking that bypasses the opt-in.
