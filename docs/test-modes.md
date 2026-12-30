---
sidebar_position: 4
---

# Testing Modes

Ellithium works with Cucumber and with TestNG. Both use the same drivers, actions, assertions and reports.

| Mode | Choose it when |
| --- | --- |
| [Cucumber](#cucumber) | People who do not write code should read or review the scenarios |
| [TestNG](#testng) | Only developers and testers read the tests |

## Cucumber

### Step 1: Runner

The runner extends `BDDSetup`, which adds the listener, the reports and parallel scenarios. List only your own packages in `glue`.

```java
package runner;

import Ellithium.core.base.BDDSetup;
import io.cucumber.testng.CucumberOptions;

@CucumberOptions(
        glue = {"steps"},
        features = "src/test/resources/features",
        tags = "@smoke")
public class TestRunner extends BDDSetup {
}
```

### Step 2: Hooks

Open the browser before every scenario and close it afterwards:

```java
package steps;

import Ellithium.core.driver.DriverFactory;
import Ellithium.core.driver.HeadlessMode;
import Ellithium.core.driver.LocalDriverConfig;
import Ellithium.core.driver.LocalDriverType;
import io.cucumber.java.After;
import io.cucumber.java.Before;

public class Hooks {
    @Before
    public void openBrowser() {
        DriverFactory.getNewDriver(
                new LocalDriverConfig(LocalDriverType.Chrome).setHeadlessMode(HeadlessMode.True));
    }

    @After
    public void closeBrowser() {
        DriverFactory.quitDriver();
    }
}
```

### Step 3: Feature File

`src/test/resources/features/login.feature`:

```gherkin
@smoke
Feature: Login

  Scenario: A valid user sees the secure area
    Given the login page is open
    When the user logs in as "tomsmith" with "SuperSecretPassword!"
    Then the message contains "You logged into a secure area!"
```

### Step 4: Steps

Cucumber creates the step classes before the hook opens the browser. So ask for the driver inside a step, not in a field or a constructor.

```java
package steps;

import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.core.driver.DriverFactory;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import pages.LoginPage;

public class LoginSteps {
    private LoginPage page;

    @Given("the login page is open")
    public void openLoginPage() {
        page = new LoginPage(DriverFactory.getCurrentDriver()).open("https://the-internet.herokuapp.com/login");
    }

    @When("the user logs in as {string} with {string}")
    public void logIn(String user, String password) {
        page.logIn(user, password);
    }

    @Then("the message contains {string}")
    public void checkMessage(String expected) {
        AssertionExecutor.hard.assertContains(page.message(), expected);
    }
}
```

The page object `LoginPage` is [below](#page-object). It is the same for both modes.

## TestNG

### Step 1: Base Test Class

```java
package tests;

import Ellithium.core.driver.DriverFactory;
import Ellithium.core.driver.LocalDriverConfig;
import Ellithium.core.driver.LocalDriverType;
import org.openqa.selenium.WebDriver;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;

public class BaseTests {
    protected WebDriver driver;

    @BeforeClass
    public void openBrowser() {
        driver = DriverFactory.getNewDriver(new LocalDriverConfig(LocalDriverType.Chrome));
    }

    @AfterClass(alwaysRun = true)
    public void closeBrowser() {
        DriverFactory.quitDriver();
    }
}
```

### Step 2: Tests

```java
package tests;

import Ellithium.Utilities.assertion.AssertionExecutor;
import org.testng.annotations.DataProvider;
import org.testng.annotations.Test;
import pages.LoginPage;

public class LoginTests extends BaseTests {

    @DataProvider
    public Object[][] logins() {
        return new Object[][] {
            {"tomsmith", "SuperSecretPassword!", "You logged into a secure area!"},
            {"tomsmith", "wrong", "Your password is invalid!"}
        };
    }

    @Test(dataProvider = "logins")
    public void loginShowsTheRightMessage(String user, String password, String expected) {
        LoginPage page = new LoginPage(driver).open("https://the-internet.herokuapp.com/login");
        page.logIn(user, password);
        AssertionExecutor.hard.assertContains(page.message(), expected);
    }
}
```

The browser can also come from an annotation, without a base class. See [`@WithDriver`](/driverfactory#declarative-test-fixtures-withdriver).

## Page Object

```java
package pages;

import Ellithium.Utilities.interactions.DriverActions;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

public class LoginPage {
    private final DriverActions<WebDriver> actions;

    private final By username = By.id("username");
    private final By password = By.id("password");
    private final By loginButton = By.cssSelector("button[type='submit']");
    private final By message = By.id("flash");

    public LoginPage(WebDriver driver) {
        actions = new DriverActions<>(driver);
    }

    public LoginPage open(String url) {
        actions.navigation().navigateToUrl(url);
        return this;
    }

    public void logIn(String user, String secret) {
        actions.elements().sendData(username, user);
        actions.elements().sendData(password, secret);
        actions.elements().clickOnElement(loginButton);
    }

    public String message() {
        return actions.elements().getText(message);
    }
}
```

Every action waits for its element, so the page object needs no waits of its own.
