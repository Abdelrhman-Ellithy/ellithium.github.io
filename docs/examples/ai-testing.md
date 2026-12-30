---
sidebar_position: 6
title: AI-Powered Testing
id: ai-testing
---

# AI-Powered Testing Examples

| Example | Needs a language model? |
|---|---|
| [Self-healing locators](#1-self-healing-locators) | No. A language model is optional |
| [Codegen Recorder](#2-codegen-recorder) | No |
| [Tests from plain text](#3-tests-from-plain-text) | Yes |
| [Next steps in a running test](#4-next-steps-in-a-running-test) | Yes |
| [Test data with edge cases](#5-test-data-with-edge-cases) | Yes |

All settings are in `src/main/resources/properties/ai-config.properties`. Ellithium creates this file on the first run. Keep the key of your language model in the environment variable `LLM_API_KEY`, never in the file.

---

## 1. Self-Healing Locators

You do not need special code. Every action of `DriverActions` can repair a broken locator:

```java
package pages;

import Ellithium.Utilities.interactions.DriverActions;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class CheckoutPage {
    private final DriverActions<WebDriver> actions;

    private final By promoField = By.id("promo-code-input");
    private final By applyButton = By.cssSelector("[data-testid='apply-promo']");
    private final By total = By.cssSelector(".order-summary .total");

    public CheckoutPage(WebDriver driver) {
        actions = new DriverActions<>(driver);
    }

    public void applyPromoCode(String code) {
        actions.elements().sendData(promoField, code);
        actions.elements().clickOnElement(applyButton);
    }

    public String total() {
        return actions.elements().getText(total);
    }
}
```

What happens:

1. **While the locator works**, Ellithium remembers how the element looks.
2. **When the locator breaks**, for example because `promo-code-input` is now `coupon-input`, Ellithium looks for the same element on the new page and continues with it.
3. **When no element fits**, it does not guess. The test fails with the normal Selenium error.
4. **After the run**, `Test-Output/Reports/healing-report.md` lists every repaired locator with the new one. Check it, then correct your page object.

Choose what a repair does:

```properties
# HEAL_AND_NOTIFY, HEAL_AND_CONTINUE, SUGGEST_ONLY or DISABLED
ai.healing.strategy=HEAL_AND_NOTIFY
```

The strategies, the reports and the changes to your source files are explained on the [Self-Healing](/ai/self-healing) page.

---

## 2. Codegen Recorder

Record a login page and get a test class:

```bash
mvn -q exec:java \
  -Dexec.mainClass=Ellithium.core.ai.codegen.CodegenCli \
  -Dexec.args="https://the-internet.herokuapp.com/login --target test --output src/test/java --package tests"
```

A browser opens. Use the page as a user would, then click **Stop** in the overlay.

### Record After a Login

Save the login once, and start the next recording with it:

```bash
# Log in by hand, then stop
mvn -q exec:java -Dexec.mainClass=Ellithium.core.ai.codegen.CodegenCli \
  -Dexec.args="https://app.example.com/login --save-storage auth-state.json"

# Start as a logged-in user
mvn -q exec:java -Dexec.mainClass=Ellithium.core.ai.codegen.CodegenCli \
  -Dexec.args="https://app.example.com/orders --load-storage auth-state.json --target pom --package pages"
```

`auth-state.json` holds your session. Do not commit it to Git.

All options are on the [Codegen Recorder](/ai/codegen-recorder) page.

---

## 3. Tests from Plain Text

Describe the tests in `src/test/resources/login-tests.json`:

```json
[
  {
    "testId": "TC-LOGIN-01",
    "description": "Enter the username 'tomsmith' and the password 'SuperSecretPassword!'. Click the login button. Verify that the message contains 'You logged into a secure area!'.",
    "targetUrl": "https://the-internet.herokuapp.com/login"
  },
  {
    "testId": "TC-LOGIN-02",
    "description": "Enter the username 'nobody' and the password 'wrong'. Click the login button. Verify that the message contains 'Your username is invalid!'.",
    "targetUrl": "https://the-internet.herokuapp.com/login"
  }
]
```

Generate the code with a small program:

```java
package tools;

import Ellithium.Utilities.ai.EllithiumAIEngine;
import Ellithium.Utilities.ai.GeminiProvider;
import Ellithium.Utilities.ai.LLMProvider;

public class GenerateLoginTests {
    public static void main(String[] args) {
        LLMProvider provider = new GeminiProvider(
                "https://generativelanguage.googleapis.com/v1beta/",
                System.getenv("LLM_API_KEY"),
                "gemini-3.1-flash-lite");

        new EllithiumAIEngine(provider).generateFrom("src/test/resources/login-tests.json");
    }
}
```

You get page objects, TestNG classes and `.feature` files. A test that already exists is skipped when you run the program again. Read the code before you use it: a language model can misunderstand your description.

---

## 4. Next Steps in a Running Test

Log in with normal code, and describe only the long part in words:

```java
package tests;

import Ellithium.Utilities.ai.EllithiumAIEngine;
import Ellithium.Utilities.ai.GeminiProvider;
import Ellithium.Utilities.ai.LLMProvider;
import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.Utilities.interactions.DriverActions;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.testng.annotations.Test;

public class OnboardingTests extends BaseTests {

    @Test
    public void newCompanySeesTheDashboard() {
        DriverActions<WebDriver> actions = new DriverActions<>(driver);
        actions.navigation().navigateToUrl("https://app.example.com/login");
        actions.elements().sendData(By.id("email"), System.getenv("TEST_USER"));
        actions.elements().sendData(By.id("password"), System.getenv("TEST_PASSWORD"));
        actions.elements().clickOnElement(By.id("login-btn"));

        LLMProvider provider = new GeminiProvider(
                "https://generativelanguage.googleapis.com/v1beta/",
                System.getenv("LLM_API_KEY"),
                "gemini-3.1-flash-lite");
        EllithiumAIEngine.continueFrom(driver, provider, """
                Fill the company name with 'Test Company'.
                Select 'Software' as the industry.
                Click 'Finish Setup'.""");

        AssertionExecutor.hard.assertTrue(
                actions.elements().isElementDisplayed(By.cssSelector(".dashboard-welcome")), "dashboard is visible");
    }
}
```

`BaseTests` is on the [Testing Modes](/test-modes#step-1-base-test-class) page. Always finish with a normal assertion, so the test itself decides about the result.

The steps can also come from a file: `EllithiumAIEngine.continueFromFile(driver, provider, "src/test/resources/onboarding.txt")`.

---

## 5. Test Data with Edge Cases

The language model invents difficult requests, and the API must reject them without a server error:

```java
package apis;

import Ellithium.Utilities.ai.GeminiProvider;
import Ellithium.Utilities.ai.LLMProvider;
import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.core.ai.generators.AITestDataGenerator;
import io.restassured.response.Response;
import org.testng.annotations.Test;

import java.util.List;

import static io.restassured.RestAssured.given;

public class RegistrationEdgeCaseTests {

    @Test
    public void unusualRequestsCauseNoServerError() {
        LLMProvider provider = new GeminiProvider(
                "https://generativelanguage.googleapis.com/v1beta/",
                System.getenv("LLM_API_KEY"),
                "gemini-3.1-flash-lite");
        List<String> payloads = AITestDataGenerator.generateFuzzingData(
                "User registration: username (string, 3-30 characters), email (string), age (integer, 18-120)", 10, provider);
        AssertionExecutor.hard.assertFalse(payloads.isEmpty(), "no payload was generated");

        AssertionExecutor.soft soft = new AssertionExecutor.soft();
        for (String payload : payloads) {
            Response response = given()
                    .baseUri(System.getenv("API_URL"))
                    .contentType("application/json")
                    .body(payload)
                    .post("/register");
            soft.assertTrue(response.statusCode() < 500, "no server error for " + payload);
        }
        soft.assertAll();
    }
}
```

For the usual limits and invalid values you need no language model. Use the [Test Data Generator](/utilities/test-data-generator#limits-and-invalid-values).
