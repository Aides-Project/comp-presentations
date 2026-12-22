# Presentations

Review an authorized PPTX in Aides 0.9.0 or later with file and format v1 support and the host Office helper. Enable the connector and Skill in one Area, grant listing and reading for the selected input, then try “Outline these slides and flag text that may overflow.” Notes have a separate operation. Leave it disabled unless you want the whole deck’s notes included.

No network connection, account, script, scheduled task or private data store is required. Removing a binding stops access. Uninstalling leaves the selected files in place. This initial version has no migration.

## Development
~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
export AIDES_COMPONENT_CLI="$PWD/.aides-tools/cli/index.mts"
node .aides-tools/cli/index.mts inspect
node .aides-tools/cli/index.mts locales
node .aides-tools/cli/index.mts validate
node .aides-tools/cli/index.mts test
node --test test/*.test.mjs
node .aides-tools/cli/index.mts package
node .aides-tools/cli/index.mts verify dist/*.zip dist/*.sha256
~~~

Use Node 24.12+ and the pinned tools above in a clean checkout. Run the fixture cases with `node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json`. Keep both workflow references at the same verified commit. Use a disposable debug workspace to check the final archive and digest before requesting release approval. Production installation requires a compatible official signed catalog.

## Editing in Chat

Supply material, then request a deck outline. For example, “Visits rose from 12 in May to 34 in June. Draft two slides, including a column chart, and propose speaking cues.” Approve access to speaker notes separately. Use the local model only. Reading notes or editing them with `annotate` includes all speaker notes for that deck. Binding `annotate` also permits reading notes through the staged result. Leave both `speaker` and `annotate` disabled to exclude them. Existing notes travel with the PPTX even if hidden in review.

For templates, select an authorized file and choose a layout ID for each new slide. Give a PNG its own selection. When both inputs are needed and only one source can be bound, select a dedicated folder containing only those files. A folder grant covers its contents. Reordering takes every current slide ID exactly once. Keep slide IDs distinct from shape IDs. A template edit can use these two steps in the same `params.edits` with one selected PNG handle in `attachments`.

~~~json
[
  {"op":"order","slides":[258,256,257]},
  {"op":"image","slide":257,"shape":3,"attachment":0}
]
~~~

Review the structural preview and warnings. The helper preserves the original layout relationship and uses explicit text boxes on new slides. Check missing fonts, chart data, image fit and overflow in a viewer. No PDF or pixel-accurate rendering. Animated or grouped objects, complex edits, external links, macros and embedded binary parts such as printer settings may block processing. Files must be unencrypted PPTX. Use non-interlaced 8-bit PNG. Limits include 200 slides, 128 ordered edits, 15 attachments, 32 MiB total file input and bounded structured results.

Select a separate destination and review Save As. Only the host writes files after approval. Replacement needs independent update permission, an unchanged source and a new approval. On failure keep the original, reopen it and review again. For an uncertain result, check the approval ID before trying anything else. Only an ok status with the expected SHA-256 confirms a save.

For an optional binary round trip use a disposable Python environment with python-pptx 1.0.2, lxml 6.2.1, Pillow 11.3.0 and openpyxl 3.1.5. Run `AIDES_OFFICE=/absolute/path/to/debug/AidesOffice python test/deck.py -v` locally. The synthetic template uses shared media and an internal link. The test also checks chart and workbook values with independent readers.

## Native editor

Enable the editor against the same connector. Its **Source or template** field is required for existing decks only. Open **Create or add slides** to start from a blank deck or outline without a source. To edit a template, select a PPTX, check the layout IDs, then append a slide or expand an existing row to inspect shapes. Shape details show IDs, dimensions in points, content and editability. Enter the shape ID on that row. The three-slide order editor accepts a combined picture replacement. Use local Chat for other lengths and multi-step edits. The native chart uses two labels and numeric values. The table uses a header and two text rows. Review the staged warnings before saving. Each action starts from the chosen original. Reopen a saved copy to build on it.

To export a transcript open **Speaker notes and text export**, read the notes, copy the selected text in the desired order, enter a new .txt name, paste and review the text, stage it and approve Save As. Editing invalidates the previous preview. Native Chat can also prepare a full transcript for review. Existing notes remain inside the PPTX unless explicitly changed. No Widget reads slides or notes.

Review both locales offline using a disposable AidesDesktop binary. Run `AidesDesktop --component-preview component/views/editor.json --fixture test/fixtures/preview.json --state normal --component-language zh-Hans`. Repeat for en and the empty, error and denied states. Add translations alongside locales/en.json. Missing keys use English.
