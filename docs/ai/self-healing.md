---
sidebar_position: 2
---

# Self-Healing Configuration

When a locator no longer finds its element, Ellithium looks for that element in three steps:

1. **Tier 1, stored fingerprint:** compares the page with what it saved when the locator last worked.
2. **Tier 2, local model:** ranks similar elements with a small model inside the JAR. Nothing leaves your machine.
3. **Tier 3, language model:** optional and off by default. It may choose one of the found elements or decline.

Each tier may decline, because a repair with the wrong element can hide a real defect. Every repair is listed in `Test-Output/Reports/healing-report.md`. Read that list before you accept the repairs.

Your test code does not change: healing works inside the normal `DriverActions` calls.

## Settings File

All settings are in **`src/main/resources/properties/ai-config.properties`**. The first run creates this file with the values shown on this page.

### Healing Strategy

```properties
ai.healing.strategy=HEAL_AND_NOTIFY
```

| Value | What happens when a locator breaks |
| --- | --- |
| `HEAL_AND_NOTIFY` | Repairs it, continues the test and logs a warning with the new locator |
| `HEAL_AND_CONTINUE` | Repairs it and continues without a warning |
| `SUGGEST_ONLY` | Logs a suggestion but does not use it, so the test still fails |
| `DISABLED` | No healing |

### Execution Mode

```properties
ai.execution.mode=CI
```

| Value | What happens to your source files |
| --- | --- |
| `CI` | They are never changed. The repairs are reported and exported as proposals |
| `PROPOSAL_ONLY` | The same: repairs are exported for review |
| `LOCAL` | The healed locator is written into your Page Object |

A locator is written or proposed only with the `HEAL_AND_NOTIFY` strategy and a score of at least `ai.healing.storeThreshold`. In `LOCAL` mode, a file with uncommitted changes is skipped, so commit your Page Objects first.

The proposals are in `Test-Output/healing-proposals/`:

- **`locator-patches.json`**: file, field, new locator, score and tier of every repair
- **`healing-locators.patch`**: the same as a patch file that you can review and apply with `git apply`

### Limits for All Tiers

```properties
# true: the wait methods heal too, before they fail on a timeout
ai.healing.waits.enabled=true

# true: a test that failed after a repair is marked, because the repair may be the cause
ai.healing.failOnSuspectHeal=true

# a repair below this score is used once, but never saved or written to source
ai.healing.storeThreshold=0.75

# logs an error and writes Test-Output/.healstatus after this many repairs, -1 is off
ai.healing.ciAlertThreshold=-1
```

### Tier 1: Stored Fingerprints

Every time a locator works, Ellithium saves a fingerprint of its element in a small SQLite database, `Test-Output/healing-baselines.db`. At the end of the run it also writes `healing-baselines.json`, which is easier to read and compare.

Keep `Test-Output/healing-baselines.db` between runs, in a pipeline as well. Without it, Tier 1 has nothing to compare with and Tier 2 must work without a fingerprint.

```properties
ai.tier1.enabled=true

# a fingerprint that was not used for this many days is removed, 0 keeps all
ai.healing.baselineTtlDays=30
```

### Tier 2: Local Model

```properties
ai.tier2.enabled=true

# lowest score the local model may accept
ai.onnx.similarityThreshold=0.70

# if the two best elements are closer than this, Ellithium looks for a clear difference or declines
ai.healing.ambiguityMargin=0.04

# how many elements the model compares, and the upper limit for very large pages
ai.onnx.maxCandidates=60
ai.onnx.hardCandidateLimit=300

# score of a repair without a stored fingerprint
ai.healing.semanticFallbackScore=0.65

# longest wait for the model to load, in milliseconds
ai.onnx.initMaxWaitMs=30000
```

#### How Careful Tier 2 Is

With a stored fingerprint, Tier 2 estimates the chance that the found element is the right one and accepts it only if that chance is high enough:

```properties
ai.gate.mode=bayes

# how many correct repairs one wrong repair costs. Higher declines more often
ai.gate.wrongCost=3.0

# expected share of broken locators whose element is really gone
ai.gate.absentPrior=0.02
```

With `wrongCost=3`, the chance must be at least 3 / (1 + 3) = 75 %. Set a higher value if a wrong repair is expensive for you. `ai.gate.mode=rectangle` uses only the score and margin limits above.

#### Labels and Their Controls

Many pages hide the real `<input>` and show only its `<label>`. If a repair finds the label but the action needs the control, Ellithium uses the control. If the test reads text, it uses the element that shows the text.

### Tier 3: Language Model

Tier 3 runs only when Tier 1 and Tier 2 declined. The language model gets the elements they found, and may choose one of them or decline. Passwords and tokens are masked before the request is sent.

```properties
ai.tier3.enabled=false

# openai, anthropic or claude, gemini, deepseek, groq, qwen, local
ai.llm.provider=Gemini
ai.llm.model=gemini-3.1-flash-lite
ai.llm.baseUrl=https://generativelanguage.googleapis.com/v1beta/

# read from the environment variable, never write the key itself
ai.llm.apiKey=${LLM_API_KEY}

# LOW, MEDIUM or HIGH
ai.tier3.thinkingLevel=LOW

# lowest confidence the language model must report
ai.healing.confidenceThreshold=0.80

# lowest similarity to the stored fingerprint, 0.0 skips this check
ai.healing.tier3BaselineMatchFloor=0.10

# longest wait for one answer in milliseconds, and how often to try. CI mode always tries once
ai.llm.healMaxWaitMs=15000
ai.llm.maxRetries=3
```

To use another provider, write a class that implements `Ellithium.Utilities.ai.LLMProvider` and name it in `ai.llm.providerClass`. Then `ai.llm.provider` is ignored.

### Screenshots for the Language Model

```properties
ai.vision.allowWeb=false
ai.vision.allowMobile=false

# attach an explanation of a failed test to the report, needs ai.vision.allowWeb=true
ai.vision.rca.enabled=false
```

:::caution
A screenshot shows everything on the screen. Keep these settings off where personal data is visible.
:::

### Live Generation

```properties
# false: EllithiumAIEngine.continueFrom() may not leave the current site
ai.live.allowCrossOriginNavigate=true
```

Set it to `false` when a test works on pages you do not trust, because a page could try to send the browser somewhere else.

### Telemetry

```properties
# records kept in memory per run
ai.telemetry.maxRecords=100000
```

## Tests for Missing Elements

A test that must prove an element is **gone** should not be healed. Use `isElementPresent` or `waitForElementToDisappear`, because these two never heal. To keep one presence wait from healing, pass `false` as the last value:

```java
actions.waits().waitForElementPresence(By.id("old-banner"), false);
```

## Switch It Off

To switch all healing off at once on one machine, create an empty file named `ai-disable` in the folder `.ellithium` of your home folder. Delete the file to switch healing on again.
