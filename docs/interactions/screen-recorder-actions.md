---
sidebar_position: 12
---

# Screen Recorder Actions

`ScreenRecorderActions` captures video and screenshots during tests.

## Access

Instantiate directly (not via `DriverActions`):
```java
ScreenRecorderActions screenRecorder = new ScreenRecorderActions<>(driver);
```

## Methods (from the framework)

```java
java.io.File captureScreenshot(String screenshotName);
void startRecording(String name);
String stopRecording();              // Returns absolute path to the compiled MP4
static int pendingCompilations();   // Returns count of async compilations still in progress
static boolean awaitPendingCompilations(long timeout, TimeUnit unit);   // Waits for them, true if all are finished
```

## Usage

```java
ScreenRecorderActions screenRecorder = new ScreenRecorderActions<>(driver);

// Start recording
screenRecorder.startRecording("LoginTest");

// ... perform test actions ...

// Stop recording and get the video path
String videoPath = screenRecorder.stopRecording();

// Take an on-demand screenshot
File shot = screenRecorder.captureScreenshot("LoginPage");
```

## TestNG Example

```java
public class RecordedLoginTest {
    private ScreenRecorderActions<WebDriver> screenRecorder;

    @BeforeClass
    public void setUp() {
        WebDriver driver = DriverFactory.getNewDriver(new LocalDriverConfig(LocalDriverType.Chrome));
        screenRecorder = new ScreenRecorderActions<>(driver);
    }

    @AfterClass(alwaysRun = true)
    public void tearDown() {
        DriverFactory.quitDriver();
    }

    @BeforeMethod
    public void start(Method method) {
        screenRecorder.startRecording(method.getName());
    }

    @AfterMethod
    public void stop() {
        screenRecorder.stopRecording();
    }
}
```

## Auto-Recording via Listeners

When the driver is created before the `@Test` method begins (e.g., in `@BeforeClass`), the framework's built-in listeners automatically start and stop recording around each test. This behaviour is controlled by three properties in `config.properties`:

| Property | Default | Description |
|---|---|---|
| `recordGUITestExecution` | `true` | Enables the recording engine |
| `attachRecordedGUITestExecutionToReport` | `true` | Embeds the MP4 in the Allure report |
| `attachRecordedGUITestExecutionToReportOnlyOnFailure` | `false` | Only attaches the video when the test fails, reducing report size |

## Videos Are Created in the Background

A web video is put together after the test, in the background. The next test does not wait for it, and the video appears in the report when it is ready. At the end of the run, Ellithium waits up to 45 seconds for the last videos.

`ScreenRecorderActions.pendingCompilations()` tells how many are still in progress. To wait for them yourself:

```java
// Give the videos up to one minute to finish
boolean finished = ScreenRecorderActions.awaitPendingCompilations(1, TimeUnit.MINUTES);
```

## Notes

- **Pure Java MP4 Compilation**: Uses a custom JCodec-based compiler — no FFmpeg required.
- **CDP Optimization**: Chrome and Edge capture frames via Chrome DevTools Protocol (CDP) for higher frame rates and zero overlay interference.
- **Firefox / Safari**: Falls back to snapshot stitching (~10 FPS) which is parallel-safe.
- **Mobile (Android / iOS)**: Uses native Appium screen recording.
- Works for both web and mobile drivers; the implementation dynamically adapts to the driver type.
- Use `captureScreenshot` for quick state capture without a full recording.
