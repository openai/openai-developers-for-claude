---
description: Use when an OpenAI API request fails or the user asks what an error means, including blocked access to api.openai.com, 401 invalid_api_key, missing OPENAI_API_KEY, 429 insufficient_quota, 429 rate_limit_exceeded, or 403 model_not_found. Classify the failure, name the next step, route credential setup to openai-platform-api-key, and current guidance to openai-docs.
---

# OpenAI API Troubleshooting

Use this for runtime OpenAI API failures after a request has already been made. Keep key setup in `openai-platform-api-key` and current guidance in `openai-docs`.

## Routing

1. Sandboxed or blocked outbound network access
   - Treat DNS errors, connection timeouts, connection resets, or inability to reach `api.openai.com` before any API response as transport problems first.
   - If the failure came from a sandboxed or restricted run, explicitly recommend retrying the actual request with network access enabled or outside that restriction; only classify API-side auth, quota, rate-limit, or model access after a concrete OpenAI response exists.

2. Authentication or missing-key errors
   - Route `401`, `invalid_api_key`, missing `OPENAI_API_KEY`, or malformed-key cases to authentication.
   - If a key must be created or configured, explicitly hand off to `openai-platform-api-key`; do not stop at generic "create a fresh key" advice.

3. Billing and usage limits
   - For HTTP 429, inspect `error.code` before `error.type`. Several billing failures share the type `insufficient_quota`. If the code and message do not identify the cause, ask for the redacted error fields. Do not assume the user needs credits.
   - `credit_balance_exhausted` means the prepaid balance is empty. Direct the user to [add API credits](https://platform.openai.com/settings/organization/billing).
   - `organization_spend_limit_exceeded` means the organization reached its enforced spend limit. Ask the owner to review [organization limits](https://platform.openai.com/settings/organization/limits).
   - `project_spend_limit_exceeded` means the project reached its enforced spend limit. Ask the project owner to review the affected [project settings](https://platform.openai.com/settings/).
   - `organization_usage_limit_exceeded` means the organization reached its OpenAI-assigned usage limit. Direct the user to request a higher [approved usage limit](https://platform.openai.com/settings/organization/limits) or contact support.
   - Retrying cannot fix a billing limit. Do not purchase credits or change billing settings.

4. Rate limits
   - For `rate_limit_exceeded`, pace requests and respect `Retry-After` when present. Otherwise use bounded exponential backoff.
   - For `slow_down`, respect `Retry-After`, reduce the request rate, and increase it gradually.

5. Model, project, or organization access
   - For `model_not_found`, verify the exact model ID and project access. For `403`, inspect the message for the specific restriction before attributing it to key permissions.

## Rules

- Distinguish `insufficient_quota` from ordinary rate limiting even when both arrive as `429`.
- Distinguish transport failures from API responses; if the request has not reached OpenAI yet, repair the network path before classifying the API failure.
- Use the [API error codes guide](https://developers.openai.com/api/docs/guides/error-codes) to verify the next step.
- Keep user-facing answers short: likely class, reason, next action.
- Do not rotate or create keys here.
- Use `openai-docs` when remediation depends on current guidance, links, limits behavior, or wording that may drift.
