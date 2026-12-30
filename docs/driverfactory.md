---
sidebar_position: 3
---

# DriverFactory

The `DriverFactory` class is a thread-safe factory for creating and managing WebDriver instances for web and mobile testing.

## Features

- Thread-safe driver management
- Support for local and remote WebDriver instances
- Mobile driver support (Android/iOS)
- Fluent configuration API
- Built-in event listeners and logging

## Web Driver Creation

### Local Web Driver

```java
// Basic local Chrome driver
WebDriver driver = DriverFactory.getNewLocalDriver(LocalDriverType.Chrome);
```

```java
// Configured Chrome driver
WebDriver driver = DriverFactory.getNewLocalDriver(
    LocalDriverType.Chrome,
    HeadlessMode.False,
    PrivateMode.True,
    PageLoadStrategyMode.Normal,
    WebSecurityMode.SecureMode,
    SandboxMode.Sandbox
);
```

### Remote Web Driver

```java
// Remote driver with Selenium Grid
WebDriver driver = DriverFactory.getNewRemoteDriver(
    RemoteDriverType.REMOTE_Chrome,
    URI.create("http://localhost:4444").toURL(),
    capabilities
);
```

## Mobile Driver Creation

```java
// Android
AndroidDriver driver = DriverFactory.getNewMobileDriver(
    MobileDriverType.Android,
    URI.create("http://127.0.0.1:4723").toURL(),
    capabilities
);
```

```java
// iOS
IOSDriver driver = DriverFactory.getNewMobileDriver(
    MobileDriverType.IOS,
    URI.create("http://127.0.0.1:4723").toURL(),
    capabilities
);
```

### Cloud Mobile Driver

Ellithium natively supports executing mobile tests on cloud provider device farms. It automatically nests W3C-compliant provider options under the correct key (`bstack:options`, `sauce:options`, `lt:options`) and accepts credentials directly or via environment variables.

#### Supported Cloud Providers

| `CloudProviderType` | Service | Default Hub |
|---|---|---|
| `BROWSERSTACK` | BrowserStack | `hub-cloud.browserstack.com/wd/hub` |
| `SAUCE_LABS` | Sauce Labs | `ondemand.us-west-1.saucelabs.com/wd/hub` |
| `LAMBDATEST` | LambdaTest | `mobile-hub.lambdatest.com/wd/hub` |
| `LOCAL` | Local Appium | `127.0.0.1:4723` |

#### Fluent Builder Example

```java
// BrowserStack Android — full builder pattern
CloudMobileDriverConfig cloudConfig = new CloudMobileDriverConfig()
    .setCloudProvider(CloudProviderType.BROWSERSTACK)
    .setUsername(System.getenv("BROWSERSTACK_USERNAME"))
    .setAccessKey(System.getenv("BROWSERSTACK_ACCESS_KEY"))
    .setDriverType(MobileDriverType.Android)
    .setApp("bs://your-app-id")
    .setDeviceName("Samsung Galaxy S23")
    .setPlatformVersion("13.0")
    .setProjectName("My Project")
    .setBuildName("Build 1.0")
    .setTestName("Login Test")
    .setVideoRecording(true);

AndroidDriver driver = DriverFactory.getNewDriver(cloudConfig);

// LambdaTest iOS
CloudMobileDriverConfig ltConfig = new CloudMobileDriverConfig()
    .setCloudProvider(CloudProviderType.LAMBDATEST)
    .setUsername(System.getenv("LT_USERNAME"))
    .setAccessKey(System.getenv("LT_ACCESS_KEY"))
    .setDriverType(MobileDriverType.IOS)
    .setApp("lt://your-app-id")
    .setDeviceName("iPhone 14")
    .setPlatformVersion("16");

IOSDriver iosDriver = DriverFactory.getNewDriver(ltConfig);
```

Credentials are never hard-coded — use environment variables (`BROWSERSTACK_USERNAME`, `BROWSERSTACK_ACCESS_KEY`, `LT_USERNAME`, `LT_ACCESS_KEY`, etc.) and read them with `System.getenv()`.

For a custom Sauce Labs data center, call `.setCustomHost("ondemand.eu-central-1.saucelabs.com")` to override the default hub host.

#### Full Builder Method Reference

All builder methods return `this` for fluent chaining.

| Method | Description |
|---|---|
| `setCloudProvider(CloudProviderType)` | Select the cloud provider; updates the hub URL automatically. |
| `setUsername(String)` | Provider account username or user key. |
| `setAccessKey(String)` | Provider access / auth key. |
| `setDriverType(MobileDriverType)` | `Android` or `IOS`. |
| `setApp(String)` | App URL / cloud storage ID (e.g., `bs://app-id`). |
| `setDeviceName(String)` | Device name as shown in the provider's device list. |
| `setPlatformVersion(String)` | OS version string (e.g., `"13.0"`, `"16"`). |
| `setAutomationName(String)` | Appium automation backend; defaults are `UiAutomator2` / `XCUITest`. |
| `setProjectName(String)` | Logical project label for grouping runs in the provider dashboard. |
| `setBuildName(String)` | CI build label (e.g., `"v2.1.0-rc1"`). |
| `setTestName(String)` | Individual test or scenario name. |
| `setVideoRecording(boolean)` | Enable cloud-side video capture. |
| `setScreenshots(boolean)` | Enable cloud-side screenshot capture during execution. |
| `setRealDevice(boolean)` | `true` = real device; `false` = emulator/simulator. |
| `setDeviceOrientation(String)` | `"portrait"` or `"landscape"`. |
| `setLocalTesting(boolean)` | Enable the provider's local tunnel (BrowserStack Local, Sauce Tunnel, or LambdaTest Tunnel) for apps that access internal/localhost resources. |
| `setNetworkProfile(String)` | Simulate a network condition; e.g., `"4g-lte"`, `"3g"`, `"edge"`. |
| `setGeoLocation(String)` | ISO country code for geo-fencing tests; e.g., `"US"`, `"UK"`, `"FR"`. |
| `setAppiumVersion(String)` | Pin the Appium version on the cloud grid; e.g., `"2.0.0"`. |
| `setCustomHost(String)` | Override the default hub host for custom data centers or enterprise instances. |
| `addProviderOption(String, Object)` | Inject any arbitrary provider-specific capability key/value pair. |

## Configuration Builder Pattern

A configuration object holds all options of a driver. Set only what you need:

```java
// Browser on this machine
LocalDriverConfig config = new LocalDriverConfig(LocalDriverType.Chrome)
    .setHeadlessMode(HeadlessMode.True)
    .setPageLoadStrategy(PageLoadStrategyMode.Eager);
WebDriver driver = DriverFactory.getNewDriver(config);

// Phone or emulator with Appium
MobileDriverConfig mobileConfig = new MobileDriverConfig(MobileDriverType.Android, URI.create("http://127.0.0.1:4723").toURL())
    .setDeviceName("Pixel 8")
    .setApp("src/test/resources/apps/shop.apk");
AndroidDriver mobileDriver = DriverFactory.getNewDriver(mobileConfig);

// Cloud Mobile driver config — quickest form: provider + credentials + driver type
CloudMobileDriverConfig cloudConfig = new CloudMobileDriverConfig(
    CloudProviderType.SAUCE_LABS,
    System.getenv("SAUCE_USERNAME"),
    System.getenv("SAUCE_ACCESS_KEY"),
    MobileDriverType.IOS
);
IOSDriver iosCloudDriver = DriverFactory.getNewDriver(cloudConfig);
```

## Driver Management

```java
// Get current thread's driver
WebDriver currentDriver = DriverFactory.getCurrentDriver();

// Check if driver is actively bound and alive on current thread/scope
boolean alive = DriverFactory.isDriverAlive();

// Quit and cleanup
DriverFactory.quitDriver();
```

## Declarative Test Fixtures (`@WithDriver`)

`@WithDriver` opens and closes the browser for a TestNG test and fills the parameters of the test method. You need no `@BeforeMethod` and no `@AfterMethod`.

- On a **class**, it sets the browser for every test method that has driver parameters.
- On a **method**, it overrides the setting of the class.

| Attribute | Default | Meaning |
|---|---|---|
| `type` | `LocalDriverType.Chrome` | Browser |
| `headless` | `false` | Run without a window |
| `incognito` | `false` | Private mode |
| `pageLoadStrategy` | `Normal` | `Normal` or `Eager` |
| `webSecurity` | `SecureMode` | Web security of the browser |
| `sandbox` | `Sandbox` | Browser sandbox |
| `autoQuit` | `true` | Close the browser after the test |

The Surefire listener from the [Installation](/installation) page connects the annotation to TestNG.

### Supported Injectable Parameters

You can declare any of the following types as parameters in your `@WithDriver` test methods in any order:

| Injectable Type | Description |
|---|---|
| `WebDriver` | The active, thread-safe browser driver instance. |
| `DriverActions<WebDriver>` | Root action container wrapping the active session. |
| `ElementActions` | High-level DOM interaction engine (clicks, inputs, hover, transparent Shadow DOM). |
| `WaitActions` | Explicit and dynamic synchronization utilities. |
| `NavigationActions` | URL navigation, back/forward history, and page refresh operations. |
| `MouseActions` | Advanced mouse movements, drag-and-drop, context clicks, and offsets. |
| `JavaScriptActions` | Asynchronous and synchronous JavaScript script executions. |
| `AlertActions` | Browser modal dialog interactions (accept, dismiss, send prompt text). |
| `SelectActions` | HTML `<select>` dropdown handling (by visible text, value, or index). |
| `WindowActions` | Multi-window, browser tab switching, and sizing controls. |
| `FrameActions` | Iframe switching (by name, ID, index, or locator). |
| `CookieActions` | Browser cookie inspection, injection, and deletion. |
| `NetworkActions` | Network interception, authentication and response mocking. |
| `Sleep` | Fixed pauses. Prefer `WaitActions`. |
| `LocalDriverConfig` | The underlying resolved configuration object. |
| `ITestContext` | TestNG execution context. |

### Example: Declarative Fixture Injection

```java
import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.Utilities.interactions.ElementActions;
import Ellithium.Utilities.interactions.NavigationActions;
import Ellithium.Utilities.interactions.NetworkActions;
import Ellithium.Utilities.interactions.WaitActions;
import Ellithium.core.driver.LocalDriverType;
import Ellithium.core.execution.fixtures.WithDriver;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.testng.annotations.Test;

// Every test in this class runs in headless Chrome
@WithDriver(type = LocalDriverType.Chrome, headless = true)
public class CheckoutFixtureTest {

    @Test
    public void searchShowsProducts(NavigationActions<WebDriver> navigation, ElementActions<WebDriver> elements,
                                    WaitActions<WebDriver> waits) {
        navigation.navigateToUrl("https://example.com");
        elements.sendData(By.id("search"), "Mechanical Keyboard");
        elements.clickOnElement(By.cssSelector("button[type='submit']"));
        waits.waitForElementToBeVisible(By.className("product-card"));
    }

    // This test runs in Firefox with a window
    @Test
    @WithDriver(type = LocalDriverType.FireFox)
    public void paidOrderShowsConfirmation(NavigationActions<WebDriver> navigation, ElementActions<WebDriver> elements,
                                           NetworkActions<WebDriver> network) {
        // Answer the payment request with prepared data
        network.mockJsonResponse("/api/v1/payment", "{\"status\": \"PAID\", \"transactionId\": \"tx-98765\"}");

        navigation.navigateToUrl("https://example.com/checkout");
        elements.clickOnElement(By.id("pay-now-button"));
        AssertionExecutor.hard.assertTrue(
            elements.isElementDisplayed(By.id("payment-success-badge")), "payment confirmation is shown");
    }
}
```

## Drivers and Threads

A driver belongs to the thread that created it, so parallel tests do not disturb each other. If your own code starts another thread, give the driver to that thread:

```java
WebDriver driver = DriverFactory.getCurrentDriver();
DriverConfiguration config = DriverFactory.getCurrentDriverConfiguration();

Thread worker = Thread.ofVirtual().start(() ->
    DriverFactory.runWithDriver(driver, config, () -> {
        // Inside this block the thread knows the driver
        DriverActions<WebDriver> actions = new DriverActions<>(DriverFactory.getCurrentDriver());
        actions.waits().waitForUrlContains("/dashboard");
    }));
worker.join();
```

`runWithDriver` removes the driver from the thread at the end of the block, but does not close it. The same browser must not be used by two threads at the same time.

### Health Check: `DriverFactory.isDriverAlive()`

Check whether this thread has a driver with an open session. The check never throws an exception:

```java
if (DriverFactory.isDriverAlive()) {
    WebDriver driver = DriverFactory.getCurrentDriver();
    // Safe to perform driver-level actions
}
```


## Default Configuration Values

When not explicitly specified, the following default values are used:

| Option | Default Value | Description |
|--------|--------------|-------------|
| HeadlessMode | False | Browser headless mode (not supported with Safari) |
| PageLoadStrategy | Normal | Page load strategy (Normal or Eager) |
| PrivateMode | False | Private/Incognito mode |
| SandboxMode | Sandbox | Browser sandbox mode (not supported with Safari) |
| WebSecurityMode | SecureMode | Web security settings (not supported with Safari) |
