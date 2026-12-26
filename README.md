# Presentations

[简体中文](README.zh-Hans.md)

## Overview

Use Presentations to turn an outline into a PowerPoint deck, revise a template
or review slides before a talk. Version 1.0.0 works offline on selected PPTX
files. It shows the structure of each slide and flags possible layout problems.
Check the final appearance in a presentation viewer.

Development version 1.3.0 adds Google Slides alongside Keynote on a Mac
and read-only PowerPoint and Keynote summaries in Chat. Google access
requires reviewed registrations. This checkout has no production approval.
The signed 1.0.0 release includes only the PowerPoint workflow.

## Features

- Inspect slide order, master layouts, shape IDs and dimensions. Review warnings
  about text overflow and picture fit before saving.
- Create slides with text, PNG images, tables and charts. Rearrange slides and
  edit selected shapes in a template.
- Read speaker notes with separate permission and export reviewed text as UTF-8.
- Work in English or Simplified Chinese in the native editor, or use the Skill
  in Chat for multi-step edits.
- On a reviewed host, use Google Slides to inspect an outline and shapes,
  preview one slide and review a change to the shared original. Save a
  new PowerPoint copy separately.

## Getting started

1. Install Presentations from the signed official catalog in Aides and add it
   to an Area.
2. Connect **Selected presentations** to a folder containing a sample PPTX.
   Allow file listing and outline reading. Leave speaker notes disabled for now.
3. Enable **Draft and review presentations** in that Area. In a local Chat,
   select the Skill and ask “Outline these slides and flag text that may overflow.”
   Choose the deck if more than one matches.
4. To inspect slide details, enable **Browse slides** and the **Presentations**
   view on the same connection. Choose the deck and expand a slide.
5. For Google Slides, choose the manual connection in Area settings,
   authorize the intended account and select one Google presentation with
   Picker. For a new file allow creation alone, enter a title, then select
   the resulting file separately. Connect local Chat separately if needed.

## Examples

### Update a selected Google Slides deck in development

Ask “Show the slide IDs for both pages called Budget” or “找出两页标题都是预算的幻灯片 ID”.
The local Chat Skill needs its own approved MCP connection, current file,
display and local model grants. Choose the exact ID before requesting any
change. Chat can check thumbnail dimensions. Use the manual page for pixels,
opening, creation and export. An unavailable connection cannot be replaced
by a Drive login or the other channel.

In Google Slides, read the outline from batch 1. Copy the slide ID and
inspect its objects from batch 1. Continue in batches of ten as needed.
Use the small preview to check the slide. Each request obtains a fresh
image. Refresh the outline if access or order changes.

Choose a blank slide insertion or move by final one-based position. For an
existing top-level shape, choose its ID and either replace the entire text
(up to 1,024 UTF-8 bytes, no automatic fields) or choose a preset background.
Review the change and target, then approve once. This edits the original
and may affect all collaborators. Verify the receipt and inspect the
original for changes in formatting or overflow. Partial text is an excerpt.
A stale revision or changed order needs a fresh preview. On timeout check
Activity and the actual file before taking another action.

For a PPTX copy, grant storage, output folder lookup and export on the manual
connection. Choose an output folder, open **Save a PPTX copy** and confirm
the selected file and destination. The copy may include speaker notes.
Export never grants PowerPoint access to the new file. Review conversions
before sharing. The host limits export to 10,000,000 bytes.

### Draft or revise a PowerPoint deck

Supply material, then request a deck outline. For example, “Visits rose from
12 in May to 34 in June. Draft two slides, including a column chart, and
propose speaking cues.” Check the labels and values before saving. Use the
local model and approve speaker-note access separately if needed.

For templates, select an authorized file and choose a layout ID for each new
slide. Give a PNG its own selection. When both inputs are needed and only one
source can be bound, select a dedicated folder containing only those files. A
folder grant covers its contents. Reordering takes every current slide ID
exactly once. Keep slide IDs distinct from shape IDs. A template edit can use
these two steps in the same `params.edits` with one selected PNG handle in
`attachments`.

~~~json
[
  {"op":"order","slides":[258,256,257]},
  {"op":"image","slide":257,"shape":3,"attachment":0}
]
~~~

Select a separate destination and review Save As. Only the host writes files
after approval. Replacement needs independent update permission, an unchanged
source and a new approval. On failure keep the original, reopen it and review
again. If the result is uncertain, look up the receipt by approval ID before
trying anything else. Only an `ok` status with the expected SHA-256 confirms a
save.

### Use the native PowerPoint editor

Use the editor with **Selected presentations**. Its **Source or template** field
is required for existing decks only. Open **Create or add slides** to start from
a blank deck or outline without a source. To edit a template, select a PPTX,
check the layout IDs, then append a slide or expand an existing row to inspect
shapes. Shape details show IDs, dimensions in points, content and editability.
Enter the shape ID on that row. The three-slide order editor accepts a combined
picture replacement. Use local Chat for other lengths and multi-step edits. The
native chart uses two labels and numeric values. The table uses a header and two
text rows. Review the staged warnings before saving. Each action starts from the
chosen original. Reopen a saved copy to build on it.

To export a transcript open **Speaker notes and text export**, read the notes,
copy the selected text in the desired order, enter a new .txt name, paste and
review the text, stage it and approve Save As. Editing invalidates the previous
preview. Native Chat can also prepare a full transcript for review. Existing
notes remain inside the PPTX unless explicitly changed. No Widget reads slides
or notes.

### Review slide titles in Chat (development)

Ask “Show this deck’s slide titles in order.” The PowerPoint card keeps the
order of the approved outline. Slide IDs stay with the slides when you
reorder them. For example, ID 258 can appear before ID 256. Choose **Original
order** after sorting to see the deck order again. A partial card may omit
slides or shorten titles.

For Keynote, ask “Check slide 2 without notes.” Inspecting a slide on the
selected Mac needs approval and can launch Keynote. The card shows its
one-based slide number, title and whether it is skipped during playback.
Skipped slides still count toward the number.

Both cards use an existing result. Expanding a card never inspects a file
again or starts a slideshow. Notes require separate permission and stay
out of both cards. Open the matching authorized view to work on the deck.
If the result expires or access changes, select the source again and
request a fresh review. Never rely on a past card to authorize edits.

### Try Keynote on a Mac in development

Select **Keynote on a Mac** separately from **Selected presentations**. Choose
the actual Mac, authorize Automation on it and select only the actions you
need. Bind the Keynote view or Skill to this source in the same Area. The
offline PowerPoint editor remains independent. No Apple account credentials
are required. Loading the Keynote page performs no reads and starts no apps.
Each request requires approval and may bring Keynote to the foreground.

Use only a trusted, downloaded, silent .key presentation without automatic
playback. The host checks the document container. It can refuse encrypted files,
package directories, media, and unverified presentations. For new files choose a writable output
folder. For existing files grant **Inspect one Keynote slide** alongside the
desired actions. Recheck the actual Mac, source and destination before
approving each request.

- **New presentation** creates a blank deck with the defaults if you only
  supply the new .key name. To choose a theme, browse from offset zero, select
  a row, or use the next offset to fetch more. Use the exact layout name for
  the selected theme. The first title, body and notes are optional.
- **Selected presentation** inspects one slide at a time. Numbers start at
  one and include skipped slides. Check its theme, layout, text, object
  counts, dimensions and available layouts. Reading notes uses a separate
  button. The open action shows a temporary copy on the selected Mac.
- **Edit a new copy** starts from the original every time. Enter the desired
  changes and a new .key name, then check the slide. Editing invalidates this
  check. Copies retain skipped slides and existing notes. To continue with
  the output, select it as the new source. Confirm slide order and layout
  after reopening. Duplicating a slide includes its presenter notes. Reordering
  uses original numbers and places the slide after the destination. Text
  operations apply to the default title or body. Clearing text and notes
  each have their own button.
- **Insert an image** uses a single picture selected during authorization.
  For Photos, explicitly export just that image, then select the resulting
  copy for Keynote. No library grant travels with it. Reselect and inspect
  after changing the picture. The frame must fit the slide, in points from
  its upper left corner.
- **Insert a table or chart** accepts pasted tab-separated columns, one row
  per line. Use up to 12 rows, 8 columns and 48 cells. Avoid formulas and
  empty text. Charts use the first row and column as labels. For example,
  paste the following tab-separated data for a column, line or pie chart.

~~~text
Series	Q1	Q2
East	12	34
~~~

- **Export visible slides** accepts .pdf, .pptx or .zip for one PNG per
  visible page. No presenter notes are exported. PowerPoint export requires
  a source without skipped slides or notes. Choose PNG if PDF titles or
  PowerPoint charts cannot be verified. Check fonts, layout, order and
  chart values in the target reader before sharing. Exporting a PowerPoint
  file does not authorize the offline editor to access it.
- **Slideshow controls** affect the selected Mac and connected displays.
  Confirm the audience and close other presentations yourself. Grant start
  and the required controls on the same binding. Check a visible slide,
  then approve start, next, previous or stop individually. Advancing may
  progress a single build or end the show. Opening and presenting are
  available only from the view. Stop directly in Keynote if the session is
  interrupted.

The host verifies new files before reporting success. Only a **Synced**
state confirms system sync. Use a fresh name after a collision. For revoked
access, a changed source or an unavailable Mac, reselect and check again.
Check the Mac for login, downloads, dialogs, fonts and Automation access.
Never retry an uncertain request until you have checked Activity and the
destination. Disconnecting and uninstalling do not delete your files.

## Requirements

- Presentations 1.0.0 requires Aides 0.8.0 or later with file and format v1
  support and the host Office helper. Use a local model for the Chat examples.
  The component requires no network connection, account, script, scheduled task
  or private data store.
- Use unencrypted PPTX files and non-interlaced 8-bit PNG images. The helper
  limits work to 200 slides, 128 ordered edits, 15 attachments and 32 MiB of
  total file input. It also limits the size of structural results.
- Animated or grouped objects, complex edits, external links, macros and
  embedded binary parts such as printer settings can block processing.
- The helper preserves the original layout relationship and uses explicit text
  boxes on new slides. The PowerPoint editor has no PDF export or pixel-accurate
  rendering. Check fonts, chart data, image fit and overflow in a viewer.
- The development version (1.3.0) requires Aides 0.8.3 or later with file,
  format, Apple v1, chatSummary v1 and ecosystemServices 2 support. Keynote actions require a Mac with
  Keynote and an interactive login.
- Google Slides requires network access, a supported Google account, approved
  projects and local tool reviews. Organization or region restrictions and
  [project quotas](https://developers.google.com/workspace/guides/quota-usage-tiers)
  apply. The Standard tier is capped. Check provider terms before enabling
  any paid plan. Oversized responses and decks above 1,000 slides are refused.

## Permissions

**Google Slides (development).** Both separate OAuth connections use OpenID
and per-file access (`drive.file`). Manual reads use the Slides API and Drive
metadata. A manual export also uses Drive export. Only the explicit local
Chat connection uses the [official MCP tools](https://developers.google.com/workspace/guides/mcp-server-tools).
The host excludes speaker notes and temporary URLs from model results.
No background sync, Widget, indexing, cloud model use or automatic transfer.
Disconnect each account in Aides and revoke the corresponding Google grants
to retire access. Originals and exported files remain. Upgrading keeps the
old bindings independent. If host support is missing keep the previous
compatible package and existing grants.

**PowerPoint.** Grant access only to the input files and destination you
intend to use. Listing reveals the folder contents. Previewing a staged change
does not save it. Saving a new file and replacing an original require separate
permissions and approval. Sharing any material with a cloud model requires
separate authorization.

Reading notes or editing them with `annotate` includes all speaker notes for
that deck. Binding `annotate` also permits reading notes through the staged
result. Leave both `speaker` and `annotate` disabled to exclude them. Existing
notes travel with the PPTX even if hidden in review.

**Keynote (in development).** Grant Automation on the selected Mac.
Approve each operation individually, including reads, which can launch
Keynote. Reading presenter notes is optional for each slide. Grant a writable
folder for copies and exports. Opening a copy and controlling a slideshow
are available only from the view.

Removing a binding stops access. Uninstalling leaves your files in place.

## Development

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
export AIDES_COMPONENT_CLI="$PWD/.aides-tools/cli/index.mts"
node .aides-tools/cli/index.mts inspect
node .aides-tools/cli/index.mts locales
node .aides-tools/cli/index.mts validate
node .aides-tools/cli/index.mts test
for fixture in test/fixtures/contracts*.json; do node "$AIDES_COMPONENT_CLI" test component "$fixture"; done
node --test test/*.test.mjs
node .aides-tools/cli/index.mts package
node .aides-tools/cli/index.mts verify dist/*.zip dist/*.sha256
~~~

Use Node.js 24.12 or later. For local 1.3.0 verification, substitute the
reviewed ecosystem CLI checkout for .aides-tools throughout. Before release
update all [workflow pins](.github/workflows/check.yml) together after that
toolchain is published. Run `node "$AIDES_COMPONENT_CLI" publication check`.
Preview slides.json and slidesexport.json with both languages in normal,
empty, error and denied states. Use only synthetic files and a disposable
host. Check old bindings, denial, stale revision, removal and rollback.

In a disposable workspace, check both Chat examples with synthetic slides
in English and Simplified Chinese. Expand each card and check Activity for
duplicate requests. Verify a denied inspection yields no slide data and
revoking the binding hides previous results. Use only silent test decks.

Run the fixture cases with `node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json`. Keep both workflow references at the same verified commit. Use a disposable debug workspace to check the final archive and digest before requesting release approval. Production installation requires a compatible official signed catalog.

For an optional binary round trip use a disposable Python environment with python-pptx 1.0.2, lxml 6.2.1, Pillow 11.3.0 and openpyxl 3.1.5. Run `AIDES_OFFICE=/absolute/path/to/debug/AidesOffice python test/deck.py -v` locally. The synthetic template uses shared media and an internal link. The test also checks chart and workbook values with independent readers.

Review both locales offline using a disposable AidesDesktop binary. Run `AidesDesktop --component-preview component/views/editor.json --fixture test/fixtures/preview.json --state normal --component-language zh-Hans`. Repeat for en and the empty, error and denied states. Add translations alongside locales/en.json. Missing keys use English.

For Keynote, preview the empty, error, denied and normal states with `AidesDesktop --component-preview component/views/keynote.json --state normal --component-language en` and repeat with zh-Hans. The preview performs no Automation requests. Test live actions only in a disposable workspace on an authorized Mac with silent synthetic files. Use separate destinations and verify original digests, new copies, hidden slide and notes handling, image selection, revoked permissions and uncertain results.

## Contributing

Follow the [contribution guide](CONTRIBUTING.md) and the
[development checklist](AGENTS.md). Include a synthetic regression case
and describe any new permissions and compatibility requirements. Update
the [changelog](CHANGELOG.md) when behavior changes. Official GitHub Releases
are for reference and subscriptions. Aides installs official components only
through its signed catalog.

## License

[MIT](LICENSE). Keep the copyright and permission notice in copies.
