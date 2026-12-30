---
sidebar_position: 1
---

# AI & Codegen Overview

Ellithium can repair broken locators, record tests, and write tests and test data with a language model.

| Feature | What it does | Needs a language model |
| --- | --- | --- |
| [Self-Healing](/ai/self-healing) | Finds the element again when its locator breaks, or declines when no element fits | No. Optional third step |
| [Codegen Recorder](/ai/codegen-recorder) | Records your clicks and typing, and writes a TestNG class or a Page Object | No. Optional cleanup |
| [AI Engine](/ai/ai-engine) | Writes tests from plain text, or continues a running test from an instruction | Yes |
| [AI Test Data](/ai/ai-engine#ai-test-data-generation) | Creates edge cases and invalid payloads from a short description | Yes |

All settings are in `src/main/resources/properties/ai-config.properties`, which the first run creates.
