import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function read(relativePath) {
  return fs.readFileSync(path.join(repoRoot, relativePath), "utf8");
}

test("docs skill routes OpenAI questions through the public Docs MCP server", () => {
  const skill = read(
    "plugins/openai-developers/skills/openai-docs/SKILL.md",
  );

  assert.match(skill, /https:\/\/developers\.openai\.com\/mcp/);
  assert.match(skill, /OpenAI Docs MCP/i);
  assert.match(skill, /official OpenAI domains/i);
});

test("routing descriptions stay sharp for overlapping developer intents", () => {
  const buildApp = read(
    "plugins/openai-developers/skills/build-chatgpt-app/SKILL.md",
  );
  const submission = read(
    "plugins/openai-developers/skills/chatgpt-app-submission/SKILL.md",
  );
  const troubleshooting = read(
    "plugins/openai-developers/skills/openai-api-troubleshooting/SKILL.md",
  );
  const apiKey = read(
    "plugins/openai-developers/skills/openai-platform-api-key/SKILL.md",
  );

  assert.match(buildApp, /explicitly wants a ChatGPT App/i);
  assert.match(buildApp, /MCP server plus widget UI/i);
  assert.match(submission, /plugin directory submission/i);
  assert.match(troubleshooting, /401 invalid_api_key/i);
  assert.match(troubleshooting, /429 insufficient_quota/i);
  assert.match(apiKey, /provider-unspecified AI app/i);
  assert.match(apiKey, /requests phrased only as "using AI"/i);
  assert.match(apiKey, /credential gate/i);
});

test("API key skill uses manual local setup and does not claim automatic key creation", () => {
  const skill = read(
    "plugins/openai-developers/skills/openai-platform-api-key/SKILL.md",
  );

  assert.match(skill, /OPENAI_API_KEY/);
  assert.match(skill, /sk-proj/);
  assert.match(skill, /\.env\.local/);
  assert.match(skill, /reuse an existing key/i);
  assert.match(skill, /manual setup/i);
  assert.match(skill, /Do not gate model or prompt migrations/i);
  assert.match(skill, /After sending the credential decision message, stop until the user answers/i);
  assert.match(skill, /do not create directories, scaffold files, draft implementation plans/i);
  assert.match(
    skill,
    /https:\/\/platform\.openai\.com\/settings\/organization\/api-keys/,
  );
  assert.match(skill, /verify/i);
  assert.match(skill, /cannot mint or retrieve OpenAI API keys automatically/i);
  assert.doesNotMatch(skill, /create_encrypted_openai_api_key/);
  assert.doesNotMatch(skill, /secure encrypted provisioning/i);
  assert.match(skill, /Never inspect credentials with commands that can print secret values/i);
});

test("troubleshooting skill classifies concrete OpenAI API failures", () => {
  const skill = read(
    "plugins/openai-developers/skills/openai-api-troubleshooting/SKILL.md",
  );

  assert.match(skill, /blocked access to api\.openai\.com/i);
  assert.match(skill, /401 invalid_api_key/i);
  assert.match(skill, /429 insufficient_quota/i);
  assert.match(skill, /429 rate_limit_exceeded/i);
  assert.match(skill, /403 model_not_found/i);
  assert.match(skill, /billing/);
  assert.match(skill, /limits/);
  assert.match(skill, /do not stop at generic "create a fresh key" advice/i);
});

test("model selection uses workload docs and migrations verify the target", () => {
  const skill = read("plugins/openai-developers/skills/openai-docs/SKILL.md");
  const config = JSON.parse(read("plugins/openai-developers/.mcp.json"));
  assert.ok(skill.includes(config.mcpServers.openaiDeveloperDocs.url));

  assert.match(skill, /developers\.openai\.com\/api\/docs\/models/);
  assert.match(skill, /selection alone does not require migration metadata/i);
  assert.match(skill, /latest-model\.md/);
  assert.match(skill, /latestModelInfo.*migrationGuide.*promptingGuide.*exact URLs/);
  assert.match(skill, /latest-model\?model=<requested-model>/);
  assert.match(skill, /guide body covers the requested target/i);
  assert.match(skill, /shared guide.*explicitly applies.*discard unrelated guidance/i);
  assert.match(skill, /missing credentials block only the live call/i);
  assert.match(skill, /preserve the old effective reasoning effort when supported/i);
});

test("429 guidance distinguishes credit, spend, usage, and rate limits", () => {
  const skill = read("plugins/openai-developers/skills/openai-api-troubleshooting/SKILL.md");

  assert.match(skill, /`error.code` before `error.type`/);
  assert.match(skill, /credit_balance_exhausted.*organization\/billing/);
  assert.match(skill, /organization_spend_limit_exceeded.*organization\/limits/);
  assert.match(skill, /project_spend_limit_exceeded.*project settings/i);
  assert.match(skill, /organization_usage_limit_exceeded.*request a higher/i);
  assert.match(skill, /slow_down.*Retry-After.*gradually/i);
});

test("submission prepares local plugin review materials and preserves legacy input", () => {
  const skill = read("plugins/openai-developers/skills/chatgpt-app-submission/SKILL.md");

  assert.match(skill, /developers\.openai\.com\/plugins\/deploy\/submission/);
  assert.match(skill, /plugin ZIP/i);
  assert.match(skill, /chatgpt-app-submission\.json.*only as input/i);
  assert.match(skill, /extensions\["com\.openai"\]\.review/);
  assert.ok(skill.includes('extensions["com.openai"].publication.release_notes'));
  assert.match(skill, /five positive and three negative test cases/i);
  assert.match(skill, /skills-only plugins need neither MCP cases nor a demo/i);
  assert.match(skill, /tools_triggered.*expected_behavior/);
  assert.match(skill, /readOnlyHint/);
  assert.match(skill, /openWorldHint.*read-only web search/);
  assert.match(skill, /destructiveHint/);
  assert.match(skill, /structuredContent.*outputSchema/);
  assert.match(skill, /sensitive data solicitation/i);
  assert.match(skill, /never put credentials in the package or chat/i);
  assert.match(skill, /do not upload, submit, publish.*without explicit authorization/i);
});

test("implementation skills defer to the credential gate before API-backed work", () => {
  const files = [
    "plugins/openai-developers/skills/agents-sdk/SKILL.md",
    "plugins/openai-developers/skills/build-chatgpt-app/SKILL.md",
  ];

  for (const relativePath of files) {
    const skill = read(relativePath);
    assert.match(skill, /openai-platform-api-key/);
    assert.match(skill, /before/i);
  }
});
