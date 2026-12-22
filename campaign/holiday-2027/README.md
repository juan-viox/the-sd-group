# Holiday 2027 campaign assets

## Files

| File | What it is |
|---|---|
| `email-en.html` | Holiday email, English. Paste into the email platform as a custom HTML template. |
| `email-es.html` | Same email, Spanish. Send as a separate campaign to the Spanish preference segment. |
| `instagram-holiday.md` | Holiday post for Instagram, English and Spanish captions, ready to paste. |

Both files are standalone. They use table based layout and inline styles so they
render correctly in Outlook, Gmail, Apple Mail and on phones.

## Before sending

1. **Merge fields.** The templates use `{{first_name}}`, `{{unsubscribe_url}}` and
   `{{preferences_url}}`. Rename these to whatever the sending platform expects.
   If a contact has no first name, set the platform's fallback to `there` so the
   greeting reads "Happy Holidays, there" rather than showing the raw tag.

2. **The portrait.** The email points at
   `https://thesdgroup.co/assets/images/sarah-portrait.jpg`, which is already live.
   Nothing to upload. If that file is ever renamed, the email breaks, so leave it.

3. **Test send.** Send to a Gmail address, an Outlook address and an iPhone before
   the real send. Check that the portrait loads and the button is tappable.

## Tracking

Every link already carries UTM parameters:

| Parameter | Value |
|---|---|
| `utm_source` | `email` |
| `utm_medium` | `holiday-card` |
| `utm_campaign` | `holiday-2027` |
| `utm_content` | `cta-home-value`, `footer-site` (Spanish versions add `-es`) |

`site/assets/analytics.js` reads these when someone lands, stores them, and attaches
them to any form the person submits later, even days later on a different page. So a
lead that comes in next week still shows that this email produced it.

## Required disclosures

The footer carries the brokerage name, New Jersey license number, physical postal
address, Equal Housing Opportunity and the unsubscribe link. Do not remove any of
these. The postal address and working unsubscribe are required by CAN-SPAM.

## Audience and tone

The email is written as an **introduction**, not a thank you. It works for people who
have never met Sarah, which is most of the list. It does not thank anyone for trust or
referrals they have not given.

The **gratitude** version of this message lives in `instagram-holiday.md` instead. On
Instagram her followers already know her, so thanking them is true there.

One thing that is independent of the wording: how the list is sourced. Public property
records carry no email addresses, and buying appended emails to send to strangers
breaks the acceptable use policy at HubSpot, Mailchimp, Klaviyo and Constant Contact,
and puts the sending reputation of thesdgroup.co at risk for her real client mail.
Direct mail reaches those homeowners without that exposure. See the campaign plan.
