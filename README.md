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
