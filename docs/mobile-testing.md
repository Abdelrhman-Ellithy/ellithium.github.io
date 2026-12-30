---
sidebar_position: 8
---

# Mobile Testing

Ellithium provides robust support for mobile testing on Android and iOS platforms through its Appium integration.

## Shared Interaction Classes

Ellithium provides a unified interaction API that works for both web and mobile testing. Most interaction classes are accessed through the `DriverActions` class:

- [Element Actions](interactions/element-actions) - Basic element interactions like click, type, etc.
- [Mobile Actions](interactions/mobile-actions) - Unified cross-platform and platform-specific gestures (swipe, tap, pinch, native keys).
- [Key Press Actions](interactions/key-press-actions) - Android keys such as BACK and HOME.

For a complete overview of all interactions, see the [Interactions Overview](/interactions) page.

These classes can be accessed through the `DriverActions` class:

```java
import io.appium.java_client.android.nativekey.AndroidKey;
import io.appium.java_client.android.nativekey.KeyEvent;

// "driver" is an AndroidDriver or an IOSDriver
DriverActions<AndroidDriver> actions = new DriverActions<>(driver);

// Use the same element interaction API for mobile
actions.elements().clickOnElement(By.id("login_button"));
actions.elements().sendData(By.id("username_field"), "testuser");
actions.waits().waitForElementToBeVisible(By.id("progress_indicator"));

// Cross-platform gesture
actions.mobileActions().swipe("up", By.id("list_container"));

// Mobile-specific key operations (Android)
actions.mobileActions().pressKey(new KeyEvent(AndroidKey.BACK));
```

Additionally, Ellithium provides:

- [Screen Recorder Actions](interactions/screen-recorder-actions) - Video recording of test sessions (requires direct instantiation)

```java
// Screen Recorder needs to be instantiated directly
ScreenRecorderActions screenRecorderActions = new ScreenRecorderActions<>(driver);
```

## Setting Up Mobile Testing

### Prerequisites

- Appium Server (2.0 or higher)
- Android SDK for Android testing
- Xcode for iOS testing
- Real devices or emulators/simulators

### Cloud Testing & App Uploader

If you use cloud providers like BrowserStack, LambdaTest, or Sauce Labs, Ellithium provides the `CloudAppUploader` utility to programmatically upload your `.apk`, `.aab`, or `.ipa` files to their secure cloud storage before test execution.

```java
import Ellithium.Utilities.cloud.CloudAppUploader;
import Ellithium.core.driver.CloudProviderType;

// Upload from a local file path — returns the cloud app URL or ID
String appId = CloudAppUploader.uploadApp(
    CloudProviderType.BROWSERSTACK,
    System.getenv("BROWSERSTACK_USERNAME"),
    System.getenv("BROWSERSTACK_ACCESS_KEY"),
    "/path/to/app.apk"
);

// Upload from a local file path with a custom app ID (BrowserStack custom_id)
String appIdCustom = CloudAppUploader.uploadApp(
    CloudProviderType.BROWSERSTACK,
    System.getenv("BROWSERSTACK_USERNAME"),
    System.getenv("BROWSERSTACK_ACCESS_KEY"),
    "/path/to/app.apk",
    "MyAndroidApp"
);

// Upload from a byte array (e.g., loaded from classpath resources)
byte[] appBytes = Files.readAllBytes(Paths.get("/path/to/app.apk"));
String appIdBytes = CloudAppUploader.uploadApp(
    CloudProviderType.SAUCE_LABS,
    System.getenv("SAUCE_USERNAME"),
    System.getenv("SAUCE_ACCESS_KEY"),
    appBytes,
    "app.apk"
);

// Delete a previously uploaded app
boolean deleted = CloudAppUploader.deleteApp(
    CloudProviderType.BROWSERSTACK,
    System.getenv("BROWSERSTACK_USERNAME"),
    System.getenv("BROWSERSTACK_ACCESS_KEY"),
    "bs://app-id-to-delete"
);

// Pass the returned appId to your cloud driver configuration
CloudMobileDriverConfig cloudConfig = new CloudMobileDriverConfig()
    .setCloudProvider(CloudProviderType.BROWSERSTACK)
    .setUsername(System.getenv("BROWSERSTACK_USERNAME"))
    .setAccessKey(System.getenv("BROWSERSTACK_ACCESS_KEY"))
    .setDriverType(MobileDriverType.Android)
    .setApp(appId);
```

## Android Testing

```java
AndroidDriver driver = DriverFactory.getNewDriver(
    new MobileDriverConfig(MobileDriverType.Android, URI.create("http://127.0.0.1:4723").toURL())
        .setDeviceName("Pixel 8")
        .setApp("/path/to/app.apk"));
```

With more options, for an app that is already installed:

```java
AndroidDriver driver = DriverFactory.getNewDriver(
    new MobileDriverConfig(MobileDriverType.Android, URI.create("http://127.0.0.1:4723").toURL())
        .setDeviceName("Pixel 8")
        .setPlatformVersion("15")
        .setAutomationName("UiAutomator2")
        .setAppPackage("com.example.app")
        .setAppActivity("com.example.app.MainActivity")
        .setNoReset(true)
        .setNewCommandTimeout(60));
```

## iOS Testing

```java
IOSDriver driver = DriverFactory.getNewDriver(
    new MobileDriverConfig(MobileDriverType.IOS, URI.create("http://127.0.0.1:4723").toURL())
        .setDeviceName("iPhone 16")
        .setApp("/path/to/app.ipa"));
```

With more options:

```java
IOSDriver driver = DriverFactory.getNewDriver(
    new MobileDriverConfig(MobileDriverType.IOS, URI.create("http://127.0.0.1:4723").toURL())
        .setDeviceName("iPhone 16")
        .setPlatformVersion("18.0")
        .setAutomationName("XCUITest")
        .setUdid("auto")
        .setBundleId("com.example.app")
        .setNoReset(true)
        .setNewCommandTimeout(60)
        .setWdaLocalPort(8100));
```

For a capability without its own method, use `.addCapability("name", value)`.

## Mobile Element Interactions

Ellithium's `DriverActions` provides a unified API for mobile element interactions, making it easy to work with both Android and iOS:

```java
// "driver" is an AndroidDriver or an IOSDriver
DriverActions<AndroidDriver> actions = new DriverActions<>(driver);

// Basic interactions (work for both Android and iOS)
actions.elements().clickOnElement(By.id("login_button"));
actions.elements().sendData(By.id("username_field"), "testuser");
actions.waits().waitForElementToBeVisible(By.id("progress_indicator"));

// Cross-platform mobile gestures
actions.mobileActions().tap(By.id("login_button"));
actions.mobileActions().swipe("left", By.id("carousel_view"));

// Mobile-specific key press operations for Android
actions.mobileActions().pressKey(new KeyEvent(AndroidKey.BACK));
actions.mobileActions().longPressKey(new KeyEvent(AndroidKey.HOME), 1000);
actions.mobileActions().longPressAndroidKey(AndroidKey.VOLUME_UP, 500);
```

## Mobile-Specific Locator Strategies

```java
// Android locators
By androidElement = By.xpath("//android.widget.Button[@text='Login']");
By androidResourceId = By.id("com.example.app:id/login_button");
By androidContentDesc = AppiumBy.androidUIAutomator("new UiSelector().description(\"Login\")");

// iOS locators
By iosElement = By.xpath("//XCUIElementTypeButton[@name='Login']");
By iosAccessibilityId = AppiumBy.accessibilityId("login_button");
By iosPredicate = AppiumBy.iOSNsPredicateString("name == 'Login'");
By iosClassChain = AppiumBy.iOSClassChain("**/XCUIElementTypeButton[`name == 'Login'`]");
```

## Context Switching (Native/Web/Hybrid)

```java
// Get available contexts
Set<String> contexts = driver.getContextHandles();

// Switch to WEBVIEW context
driver.context("WEBVIEW_com.example.app");

// Perform web operations
actions.elements().clickOnElement(By.cssSelector("button.login"));

// Switch back to NATIVE_APP context
driver.context("NATIVE_APP");
```

## Mobile Device Commands

These commands belong to Appium, so call them on the driver:

```java
// App management
driver.terminateApp("com.example.app");
driver.activateApp("com.example.app");
driver.removeApp("com.example.app");
driver.isAppInstalled("com.example.app");

// Device operations
driver.rotate(ScreenOrientation.LANDSCAPE);
driver.lockDevice(Duration.ofSeconds(5));
driver.unlockDevice();
driver.hideKeyboard();

// Android-specific
driver.pressKey(new KeyEvent(AndroidKey.BACK));
driver.openNotifications();
```

## Page Object Pattern for Mobile

```java
public class LoginPage {
    private final DriverActions actions;
    
    // Locators
    private final By usernameField = By.id("username_field");
    private final By passwordField = By.id("password_field");
    private final By loginButton = By.id("login_button");
    private final By errorMessage = By.id("error_message");
    
    public LoginPage(AppiumDriver driver) {
        this.actions = new DriverActions(driver);
    }
    
    public void enterUsername(String username) {
        actions.elements().sendData(usernameField, username);
    }
    
    public void enterPassword(String password) {
        actions.elements().sendData(passwordField, password);
    }
    
    public void clickLogin() {
        actions.elements().clickOnElement(loginButton);
    }
    
    public void login(String username, String password) {
        enterUsername(username);
        enterPassword(password);
        clickLogin();
    }
    
    public boolean isErrorDisplayed() {
        return actions.elements().isElementDisplayed(errorMessage);
    }
}
```

## Screen Recording

Ellithium's [Screen Recorder Actions](interactions/screen-recorder-actions) are particularly useful for mobile testing to document test failures. Unlike other interaction classes, `ScreenRecorderActions` needs to be instantiated directly:

```java
// Create a screen recorder instance
ScreenRecorderActions screenRecorderActions = new ScreenRecorderActions<>(driver);

// Start recording before a complex operation
screenRecorderActions.startRecording("CheckoutProcess");

// Perform test steps
// ...

// Stop recording
screenRecorderActions.stopRecording();
``` 
