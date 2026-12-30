---
sidebar_position: 6
id: web-testing
title: Web Testing
---

# Web Testing with Ellithium

Ellithium provides a comprehensive API for web browser automation, built on top of Selenium WebDriver. This page covers the core concepts and techniques for web testing.

## Setting Up WebDriver

The `DriverFactory` class is the entry point for creating WebDriver instances:

```java
// Chrome with the default options
WebDriver driver = DriverFactory.getNewLocalDriver(LocalDriverType.Chrome);
```

```java
// Chrome without a window, in private mode
WebDriver driver = DriverFactory.getNewDriver(
    new LocalDriverConfig(LocalDriverType.Chrome)
        .setHeadlessMode(HeadlessMode.True)
        .setPrivateMode(PrivateMode.True));
```

Learn more in the [Driver Factory documentation](/driverfactory).

## Working with Web Elements

Ellithium's `DriverActions` class provides a unified API for all web interactions:

```java
// Initialize DriverActions
DriverActions actions = new DriverActions(driver);

// Navigate to a website
actions.navigation().navigateToUrl("https://example.com");

// Basic interactions
actions.elements().clickOnElement(By.id("submitButton"));
actions.elements().sendData(By.id("username"), "testuser");
actions.waits().waitForElementToBeVisible(By.id("statusMessage"));

// Verify element states
boolean isDisplayed = actions.elements().isElementDisplayed(By.id("statusMessage"));
String text = actions.elements().getText(By.id("result"));
```

For detailed information on all available interactions, see the [Interactions documentation](/interactions).

## Cross-Browser Testing

Ellithium supports multiple browsers out of the box:

```java
// Chrome
WebDriver chromeDriver = DriverFactory.getNewLocalDriver(LocalDriverType.Chrome);

// Firefox
WebDriver firefoxDriver = DriverFactory.getNewLocalDriver(LocalDriverType.FireFox);

// Edge
WebDriver edgeDriver = DriverFactory.getNewLocalDriver(LocalDriverType.Edge);

// Safari
WebDriver safariDriver = DriverFactory.getNewLocalDriver(LocalDriverType.Safari);
```

## Remote Web Testing

To run tests on a Selenium Grid:

```java
// Chrome on a Selenium Grid
WebDriver remoteDriver = DriverFactory.getNewRemoteDriver(
    RemoteDriverType.REMOTE_Chrome,
    URI.create("http://localhost:4444").toURL(),
    new ChromeOptions()
);
```

## Page Object Pattern

Ellithium works seamlessly with the Page Object Model pattern:

```java
public class LoginPage {
    private final DriverActions actions;
    private final By usernameField = By.id("username");
    private final By passwordField = By.id("password");
    private final By loginButton = By.id("loginButton");
    
    public LoginPage(WebDriver driver) {
        this.actions = new DriverActions(driver);
    }
    
    public void login(String username, String password) {
        actions.elements().sendData(usernameField, username);
        actions.elements().sendData(passwordField, password);
        actions.elements().clickOnElement(loginButton);
    }
    
    public boolean isErrorMessageDisplayed() {
        return actions.elements().isElementDisplayed(By.id("errorMessage"));
    }
}
```

## Handling Advanced Scenarios

### Working with Alerts

```java
// Accept alert dialog
actions.alerts().accept();

// Get alert text
String alertText = actions.alerts().getText();

// Send input to prompt
actions.alerts().sendData("User input");
```

### Working with Frames

```java
// Switch to frame by locator
actions.frames().switchToFrameByElement(By.id("myIframe"));

// Switch back to main document
actions.frames().switchToDefaultContent();
```

### Working with Multiple Windows

```java
// Switch to a new window by title
actions.windows().switchToNewWindow("Payment Page");

// Close current window and return to main window
actions.windows().closeCurrentWindow();
```

### JavaScript Operations

```java
// Click using JavaScript
actions.JSActions().javascriptClick(By.id("hiddenButton"));

// Scroll to element
actions.JSActions().scrollToElement(By.id("elementAtBottom"));
```

## Handling Synchronization

Every action waits for its element first, up to `defaultElementWaitTimeout` in [`config.properties`](/utilities/property-files). For everything else, use `waits()`:

```java
// Wait for element conditions
actions.waits().waitForElementToBeVisible(By.id("loadingIndicator"));
actions.waits().waitForElementToDisappear(By.id("loadingIndicator"));

// Wait for page state
actions.waits().waitForTitleContains("Dashboard");
actions.waits().waitForUrlContains("/dashboard");

// Wait with custom timeout (seconds)
actions.waits().waitForElementToBeVisible(By.id("element"), 30);

// Wait with custom timeout and polling interval (ms)
actions.waits().waitForElementToBeClickable(By.id("button"), 10, 500);
```

## Recording Test Sessions

Ellithium records web and mobile tests by itself when `recordGUITestExecution=true`. To record only a part of a test, do it by hand:

```java
// Create recorder
ScreenRecorderActions recorder = new ScreenRecorderActions<>(driver);

// Start recording
recorder.startRecording("LoginTest");

// Perform test steps...

// Stop recording
recorder.stopRecording();
```

## Next Steps

- Explore the complete [Interactions API](/interactions)
- Learn about the [Driver Factory](/driverfactory) capabilities
- See [Examples](/examples/web-testing) of web test automation 
