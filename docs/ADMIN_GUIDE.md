# Administrator guide

The dashboard is at `/admin`. Sign in with the email and password from your invitation. If you forget your password, ask the owner to send a reset from Supabase (Authentication, Users, Send password recovery).

## Roles

| Role | For | Can |
| --- | --- | --- |
| Owner | The Convener or a named lead | Everything, including exports, subscribers, donations and other administrators |
| Editor | Communications volunteers | Articles, events, resources, music, site content, enquiries |
| Moderator | Trained story moderators | Story submissions, publishing stories, pledges |
| Viewer | Trustees or advisers | See published content only |

Give each person the smallest role that lets them do their work. There must always be at least one owner.

## Moderating a story

1. Open **Stories**. New submissions are under **Waiting**.
2. Read the story and the facts beside it: whether the contributor gave permission to publish the story, whether she gave separate permission for her photograph, and that she confirmed she is 18 or over.
3. If you would like to publish it, email the contributor (her address is shown only to you) with any suggested edits. Wait for her agreement.
4. Open **Prepare for publishing**, apply the agreed edits, remove names of other people, schools and places, choose themes, and press **Publish to Beautiful Faces**.
5. If it should not be published, write a private reason and press **Do not publish**.

The system refuses to publish a story without the contributor's permission. A photograph is published only if she ticked the separate photograph permission.

### If a story describes danger or harm

Follow the safeguarding page. If anyone may be at immediate risk, tell the designated safeguarding lead the same day. Do not reply with advice you are not trained to give.

### Removal requests

They arrive under **Applications and enquiries**, Removal requests. Remove the content (Stories, Published, **Remove from site**; delete pledges or submissions as needed), reply to confirm, and mark the request closed. Complete within 30 days.

## Publishing articles, events, resources and music

Each section has **New**, **Edit**, **Publish** and **Unpublish**. Drafts never appear on the website.

- Articles: use a real byline. Subheadings go on their own line starting with `## `. Add an image description whenever you add an image.
- Events: past events drop off the Events page automatically.
- Resources: keep **Still in development** ticked until the final file is uploaded; the site then offers a download.
- Music: add only real, released music with working links. Then switch on **The Sound of the Movement** in Site content.

Upload images and PDFs to the `site-media` bucket in Supabase Storage and paste the public link.

## Site content

- **Meet the Convener** stays hidden until the approved biography and message are entered and **Publish** is ticked.
- **Online donations** can only be changed by the owner, and only after the payment provider is set up (INTEGRATIONS.md).

## Exporting records

Owners (and editors, for enquiries) can export CSV. Exports contain personal data: store them only on encrypted devices, share them only with people who need them, and delete them when done.

## Newsletter

People are added as "pending" and become "subscribed" only after clicking the confirmation email. Send newsletters only to "subscribed" addresses, from your email service, and include the unsubscribe link `https://www.nowomanisugly.org/newsletter/unsubscribe`.
