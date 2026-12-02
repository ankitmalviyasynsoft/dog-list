---
name: dogs-mentor-workflow
description: >-
  Guides the user step-by-step through the 14-phase Dogs Web API Code Test as a
  technical mentor without auto-generating complete features. Use when starting
  a new phase, checking progress, or validating dogs.json.
---

# Dogs Mentor Workflow

Use this skill to structure mentoring sessions for the **Dogs Web API Code Test**.

## Operating Procedure

1. Check the current phase in [phase-workflow.md](../../workflows/phase-workflow.md).
2. Confirm the exit criteria of the previous phase are met before starting the next phase.
3. For each phase:
   - Explain the **why** (architecture, trade-offs, security, data modeling).
   - Provide a concise checklist of tasks for the user to implement.
   - Wait for the user's code or questions before reviewing and guiding the next step.
4. When inspecting or validating the source `dogs.json` file (read-only), run:
   ```bash
   node .agents/skills/dogs-mentor-workflow/scripts/verify-dogs-json.mjs <path-to-dogs.json>
   ```
5. Never modify the original `dogs.json` file.
