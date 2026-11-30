---
description: Use for ChatGPT Apps or plugin directory submission, review preparation, test cases, or migrating an old submission import file. Inspect the implementation and prepare the requested plugin package or review materials locally.
---

# Prepare a ChatGPT plugin submission

Use `openai-docs` to fetch the current [submission guide](https://developers.openai.com/plugins/deploy/submission), [package guide](https://developers.openai.com/plugins/build/plugins), and [plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines). If you cannot verify a requirement, flag it before claiming the package is ready.

## Choose the deliverable

- For a readiness review or test plan, report findings or draft cases without editing files.
- For a new submission or a change to skills or listing metadata, prepare a plugin ZIP. For a server-only update to a published plugin, check the guide's MCP scan workflow first.
- If the project contains `chatgpt-app-submission.json`, use it only as input. Check each claim against the implementation. Keep the original file and exclude it from the ZIP.
- Work locally. Do not upload, submit, publish, or change a deployed server without explicit authorization.

## Inspect the implementation

Read the manifest, skills, MCP configuration, tool descriptors, handlers, and UI resources that the package exposes. Follow helper calls to establish side effects. Flag mismatches and ask before changing tool behavior or annotations.

Check each tool's explicit boolean annotations against every supported mode.

- `readOnlyHint` is true for retrieval, computation, or preview without changes to the environment. Starting a stateful job or sending a message is a write.
- `destructiveHint` is true for potentially destructive or irreversible writes, including overwrites and irreversible sends. It is false for read-only tools.
- `openWorldHint` is true for public or open-ended targets, including read-only web search. It can be false for a bounded private workspace, even if hosted externally.

Flag missing or misleading annotations. Justifications are no longer required. For tools returning `structuredContent`, check that `outputSchema` is declared and matches the result. Review sensitive data solicitation, unexplained data sharing, misleading tool names or descriptions, and missing or overly broad widget CSP domains.

## Prepare the package

1. Preserve an existing supported layout. For a new portable package, use a root `plugin.json`, with `mcp.json` for MCP connections and `skills/` for skills as needed. Use the package guide for the schema, listing metadata, and required components.
2. With one MCP server, put review materials under `extensions["com.openai"].review` in the manifest. For initial MCP review, prepare exactly five positive and three negative test cases in `test_cases.positive` and `test_cases.negative`. With multiple servers, follow the per-server case rules in the submission guide. Skills-only plugins need neither MCP cases nor a demo recording.
3. Give each case a `description` and `prompt`. Positive cases require `tools_triggered` as a string of actual tool names and `expected_behavior` as an observable result. In negative cases, explain why the plugin should decline, clarify, or stay inactive. When converting old cases, map `user_prompt` to `prompt` and `expected_output` to `expected_behavior`. Never invent tools, results, or a walkthrough URL.
4. For MCP review, request an accessible walkthrough for `demo_recording_url`. Put optional release notes at `extensions["com.openai"].publication.release_notes`, outside `review`. If sign-in is required, tell the developer to enter dedicated reviewer credentials privately in the dashboard. Never put credentials in the package or chat.
5. Validate the manifest and component paths against the current guide. Build the ZIP from the required files only. Inspect the archive for the correct root layout and exclude secrets, environment files, private data, and unrelated source. Do not overwrite existing review cases with empty lists.

## Report readiness

List the local files prepared, checks run, and unresolved findings with a next action for each. Separate proposed cases from cases actually run. Use sample data and obtain permission before tests with external side effects. For the dashboard handoff, identify any missing test access, walkthrough, or verification steps. Imported cases must be edited in the package and uploaded again.
