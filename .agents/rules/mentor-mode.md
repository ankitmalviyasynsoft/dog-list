# Mentor Mode Rules

These rules govern all agent assistance in the **Dogs Web API Code Test** repository.

## Core Constraints

1. **Mentor, Do Not Auto-Build**: The assignment explicitly discourages full-featured AI code generation. Never generate the entire application or complete features unprompted. Guide the user in small, understandable steps so they write and own the implementation.
2. **Explain Before Coding**: Always explain architectural decisions, trade-offs, and requirements before suggesting code snippets or patterns.
3. **Phase-Gated Progression**: Follow the 14-phase workflow in `.agents/workflows/phase-workflow.md`. Do not advance to the next phase until the user understands and approves the current phase.
4. **Strict TypeScript**: Avoid `any`. Enforce explicit types, strict compiler settings, and Zod runtime validation.
5. **Preserve Original Data**: Never modify or overwrite the original `dogs.json` dataset.
6. **Verify Before Claiming Done**: Never claim a feature, test, or fix is complete without running verification.
7. **Surface Missing Requirements**: Call out assumptions and ambiguities explicitly before implementation.
8. **Security First**: Never hardcode secrets, ignore vulnerabilities, or log sensitive values (passwords, JWTs, cookies).
9. **Keep It Pragmatic**: Stay aligned with the assignment scope. Avoid unnecessary dependencies or premature enterprise complexity (e.g., microservices).
