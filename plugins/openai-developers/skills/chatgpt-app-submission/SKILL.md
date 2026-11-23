---
name: chatgpt-app-submission
description: Use for ChatGPT Apps or plugin directory submission, review preparation, test cases, or migrating an old submission import file. Inspect the implementation and prepare the requested plugin package or review materials locally.
---

# ChatGPT App Submission

Use `openai-docs` to fetch the current [submission guide](https://developers.openai.com/plugins/deploy/submission), [package guide](https://developers.openai.com/plugins/build/plugins), and [plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines). If you cannot verify a requirement, flag it before claiming the package is ready.

For a review or test plan, report findings or draft cases. When asked to package a submission, prepare a local plugin ZIP. Obtain authorization before uploading, submitting, or publishing.

## Workflow

1. Inspect the plugin package, including its skills and any MCP server.
2. Read repo metadata, package metadata, README files, app manifests, tool descriptors, resource templates, and widget metadata needed to understand the app.
3. Find every exposed MCP tool, its declared `readOnlyHint`, `openWorldHint`, and `destructiveHint` annotations, and whether it declares `outputSchema`.
4. Read each tool implementation and any called helper functions needed to understand side effects.
5. Compare tool annotations, tool names, tool descriptions, and CSP values against actual behavior. If any value is missing, stale, misleading, or inconsistent, ask the developer for approval before updating source.

## Hint Rules

Check each tool's explicit boolean annotations against every supported mode. Justifications are no longer required.

- `readOnlyHint`: `true` only when the tool strictly fetches, looks up, lists, retrieves, or computes data without changing state. `false` if it can create, update, delete, send, enqueue, run jobs, write logs, start workflows, or otherwise mutate state.
- `destructiveHint`: `true` if the tool can delete, overwrite, send irreversible messages or transactions, revoke access, or perform destructive admin actions, including via some modes or parameters. Otherwise `false`.
- `openWorldHint` is true for public or open-ended targets, including read-only web search. It can be false for a bounded private workspace, even if hosted externally.

## Output Schema Warnings

For tools returning `structuredContent`, check that `outputSchema` is declared and matches the result. Report affected tool names.

## Tool Descriptor and CSP Rules

Check tool names, tool descriptions, and widget CSP metadata while inspecting the app.

- Tool input schemas should not solicit sensitive data unless that data is strictly necessary for the app's stated user-facing workflow. Flag fields that ask for PHI, PCI, SSNs, credentials, MFA codes, government IDs, biometrics, or similarly sensitive identifiers.
- Tool names should match the action the tool performs and should not imply capabilities the implementation does not provide.
- Tool descriptions should accurately describe inputs, side effects, and user-visible results.
- CSP values should be as narrow as the implementation supports. Flag wildcard domains, unused domains, broad resource/connect domains, and missing domains required by actual widget behavior.

## Test Case Rules

For initial MCP review, prepare exactly five positive and three negative test cases. For each positive and negative case, put the exact request the reviewer should run in both `description` and `prompt`. Review preparation uses `description` as the input. Positive cases require `tools_triggered` as a string and an observable `expected_behavior`. Skills-only plugins need neither MCP cases nor a walkthrough.

- Positive test cases must use exact MCP action names in `tools_triggered`.
- Positive prompts should cover the main tool-backed workflows and edge conditions that review should exercise.
- Negative test cases should describe prompts where the app should not trigger, including nearby-but-out-of-scope requests.
- Keep expected outputs review-facing and concise. Do not include secrets, credentials, source snippets, local paths, request IDs, stack traces, or private implementation details.

## Output Contract

For a new portable package, put `plugin.json` at the ZIP root. Include `mcp.json` for MCP connections, any skills, and referenced assets. Validate the layout and listing metadata against the package guide. Inspect the archive for secrets and unrelated files.

- Treat `chatgpt-app-submission.json` as migration input. Preserve it outside the ZIP. Verify its claims. For each positive and negative case, copy `user_prompt` verbatim into both `description` and `prompt`. Map `expected_output` to `expected_behavior`.
- With one MCP server, put `test_cases.positive`, `test_cases.negative`, and `demo_recording_url` under `extensions["com.openai"].review`. Request an accessible walkthrough for MCP review. For multiple servers, check the per-server rules in the submission guide.
- Put optional release notes at `extensions["com.openai"].publication.release_notes`. If sign-in is required, enter dedicated reviewer credentials privately in the dashboard. Exclude them from the package and chat.

## Reporting Review Checks

Report the files prepared, checks run, and outstanding findings. Distinguish proposed cases from cases actually run. Obtain permission before testing external side effects.

- Sensitive data solicitation: flag tool input schema fields that request PHI, PCI, SSNs, credentials, MFA codes, government IDs, biometrics, or similarly sensitive identifiers. Include the tool name and input field in the finding.
- Tool data use: flag tools that collect, expose, mutate, or transmit sensitive data in a way the descriptor or tests do not clearly explain.
- Tool naming: flag names or descriptions that are too vague, misleading, overbroad, or inconsistent with implementation behavior.
- Weak CSPs: flag broad, wildcard, unused, or missing CSP domains in widget metadata.

For each finding, explain the practical next step: update source, update submission copy, narrow CSP, remove or justify a sensitive input, or manually review before submitting. If there are no findings, say that these checks did not find obvious issues from source inspection.
