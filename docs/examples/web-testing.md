---
sidebar_position: 1
title: Web UI Testing
id: web-testing
---

# Web UI Testing Examples

These examples test the practice site [the-internet](https://the-internet.herokuapp.com). They use page objects: a page object knows the elements of a page, a test only says what to do and what to check.

```
src/test/java/
├── tests/
│   ├── BaseTests.java            # opens and closes the browser
│   ├── LoginTests.java
│   ├── AlertsTests.java
│   └── DynamicLoadingTests.java
└── pages/
    ├── LoginPage.java
    ├── AlertsPage.java
    └── DynamicLoadingPage.java
```

## Login

`BaseTests`, `LoginTests` and `LoginPage` are complete on the [Testing Modes](/test-modes#testng) page.

## Alerts

The page object:

```java
package pages;

import Ellithium.Utilities.interactions.DriverActions;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class AlertsPage {
    private final DriverActions<WebDriver> actions;

    private final By confirmButton = By.cssSelector("button[onclick='jsConfirm()']");
    private final By promptButton = By.cssSelector("button[onclick='jsPrompt()']");
    private final By result = By.id("result");

    public AlertsPage(WebDriver driver) {
        actions = new DriverActions<>(driver);
    }

    public AlertsPage open() {
        actions.navigation().navigateToUrl("https://the-internet.herokuapp.com/javascript_alerts");
        return this;
    }

    public String dismissConfirm() {
        actions.elements().clickOnElement(confirmButton);
        String question = actions.alerts().getText();
        actions.alerts().dismiss();
        return question;
    }

    public void answerPrompt(String answer) {
        actions.elements().clickOnElement(promptButton);
        actions.alerts().sendData(answer);
        actions.alerts().accept();
    }

    public String result() {
        return actions.elements().getText(result);
    }
}
```

The tests:

```java
package tests;

import Ellithium.Utilities.assertion.AssertionExecutor;
import org.testng.annotations.Test;
import pages.AlertsPage;

public class AlertsTests extends BaseTests {

    @Test
    public void dismissedConfirmIsReported() {
        AlertsPage page = new AlertsPage(driver).open();

        String question = page.dismissConfirm();

        AssertionExecutor.hard.assertEquals(question, "I am a JS Confirm", "question");
        AssertionExecutor.hard.assertEquals(page.result(), "You clicked: Cancel", "result");
    }

    @Test
    public void promptAnswerIsShown() {
        AlertsPage page = new AlertsPage(driver).open();

        page.answerPrompt("Hello World!");

        AssertionExecutor.hard.assertEquals(page.result(), "You entered: Hello World!", "result");
    }
}
```

## Elements That Appear Later

The text on this page appears only after some seconds. Every action waits for its element up to `defaultElementWaitTimeout` (5 seconds). For a slower element, add a longer time to that one call:

```java
package pages;

import Ellithium.Utilities.interactions.DriverActions;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class DynamicLoadingPage {
    private final DriverActions<WebDriver> actions;

    private final By startButton = By.cssSelector("#start button");
    private final By loadedText = By.cssSelector("#finish h4");

    public DynamicLoadingPage(WebDriver driver) {
        actions = new DriverActions<>(driver);
    }

    public DynamicLoadingPage open() {
        actions.navigation().navigateToUrl("https://the-internet.herokuapp.com/dynamic_loading/2");
        return this;
    }

    public void start() {
        actions.elements().clickOnElement(startButton);
    }

    public String loadedText() {
        // waits up to 15 seconds for this element
        return actions.elements().getText(loadedText, 15);
    }
}
```

```java
package tests;

import Ellithium.Utilities.assertion.AssertionExecutor;
import org.testng.annotations.Test;
import pages.DynamicLoadingPage;

public class DynamicLoadingTests extends BaseTests {

    @Test
    public void textAppearsAfterLoading() {
        DynamicLoadingPage page = new DynamicLoadingPage(driver).open();

        page.start();

        AssertionExecutor.hard.assertEquals(page.loadedText(), "Hello World!", "loaded text");
    }
}
```

## What the Examples Show

1. **No waits in the tests.** The actions wait for their elements.
2. **One place per page.** When a page changes, only its page object changes.
3. **Every test opens its own page.** So the tests do not depend on each other.
4. **Assertions with a message.** The report says what was checked.

More tests are in the [source code](https://github.com/Abdelrhman-Ellithy/Ellithium/tree/main/src/test/java) of Ellithium.
