---
sidebar_position: 4
---

# AI Engine & Natural Language Codegen

`EllithiumAIEngine` writes tests from plain text, or continues a running test from an instruction. It needs a language model and its key.

## Choose the Language Model

```java
import Ellithium.Utilities.ai.GeminiProvider;
import Ellithium.Utilities.ai.LLMProvider;

LLMProvider provider = new GeminiProvider(
    "https://generativelanguage.googleapis.com/v1beta/",
    System.getenv("LLM_API_KEY"),
    "gemini-3.1-flash-lite"
);
```

Also available: `AnthropicProvider` for Claude, and `OpenAICompatibleProvider` for OpenAI, DeepSeek, Groq, Qwen and local servers. For anything else, implement `LLMProvider`.

## Natural Language Codegen

Ellithium allows you to write test cases in plain English (or any natural language) and automatically generate fully scaffolded TestNG test classes, reusable Page Objects, and even BDD feature files.

### Using JSON or Text Test Cases

You can supply your test steps and descriptions in JSON or Text format.

**JSON Format Example (`tests.json`):**
```json
[
  {
    "testId": "TC-01",
    "description": "Login with valid credentials",
    "targetUrl": "https://the-internet.herokuapp.com/login"
  }
]
```

**Text Format Example (`tests.txt`):**
```text
ID: TC-01
URL: https://the-internet.herokuapp.com/login
Login with valid credentials and verify the secure area loads.
```

With a `targetUrl`, the engine opens the page in a headless browser first, so the locators come from the real page. Without one, the model has to guess them.

### Generating Code

Pass the file to the engine. Tests that it has already generated are skipped. Read the generated code before you use it.

```java
import Ellithium.Utilities.ai.EllithiumAIEngine;

EllithiumAIEngine engine = new EllithiumAIEngine(
    provider,
    "src/main/java",      // folder for the Page Objects
    "src/test/java",      // folder for the test classes
    true                  // true also writes .feature files
);

engine.generateFrom("src/test/resources/tests.json");
```

`new EllithiumAIEngine(provider)` uses the same folders and also writes `.feature` files.

```java
new EllithiumAIEngine(provider).generateFrom("src/test/resources/tests.json");
```

## Live In-Context Generation

Inside a running test you can describe the next steps in plain text. The engine reads the current page, decides the actions and executes them at once, in the same browser and the same session.

```java
// From within a running test...
EllithiumAIEngine.continueFrom(driver, provider,
    "Fill shipping name 'John', city 'Cairo', then click 'Place Order'");

// Or load steps from a local file...
EllithiumAIEngine.continueFromFile(driver, provider, "checkout-steps.txt");
```

The content of the current page is sent to the language model. Do not use this on pages with personal data unless your provider contract allows it. To keep the browser on the current site, set `ai.live.allowCrossOriginNavigate=false`.

## AI Test Data Generation

Describe the data, and `AITestDataGenerator` returns a list of JSON texts with edge cases, wrong types, extreme values and injection attempts. For everyday test data without a language model, use the [Test Data Generator](/utilities/test-data-generator).

```java
import Ellithium.core.ai.generators.AITestDataGenerator;

String schemaDesc = "User registration payload: username (string), age (int), email (string)";

// Ask for 10 different payloads
List<String> payloads = AITestDataGenerator.generateFuzzingData(schemaDesc, 10, provider);

for (String payload : payloads) {
    // Send API request with this generated edge-case payload
    System.out.println(payload);
}
```
