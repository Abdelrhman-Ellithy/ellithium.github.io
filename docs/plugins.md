---
sidebar_position: 4
---

# Plugins

A plugin is your own class that Ellithium calls at certain moments: when a browser opens, when a test starts or ends, and when something is written to the report. Use it to send results to another system, to measure times or to prepare your environment, without a change in Ellithium.

| Interface | Called when |
| --- | --- |
| `TestLifecyclePlugin` | a suite starts or ends, and a test starts, passes, fails or is skipped |
| `DriverLifecyclePlugin` | a browser or a device session is opened or closed |
| `ReportingPlugin` | a step or a file is added to the report |

All of them are in the package `Ellithium.core.spi`. Every method has an empty default, so you write only the ones you need.

## Write a Plugin

This plugin reports slow tests and counts the opened browsers:

```java
package plugins;

import Ellithium.core.driver.DriverConfiguration;
import Ellithium.core.logging.LogLevel;
import Ellithium.core.reporting.Reporter;
import Ellithium.core.spi.DriverLifecyclePlugin;
import Ellithium.core.spi.TestLifecyclePlugin;
import org.openqa.selenium.WebDriver;

import java.util.concurrent.atomic.AtomicInteger;

public class SlowTestPlugin implements TestLifecyclePlugin, DriverLifecyclePlugin {
    private static final AtomicInteger OPENED = new AtomicInteger();

    @Override
    public void onDriverCreated(WebDriver driver, DriverConfiguration config) {
        OPENED.incrementAndGet();
    }

    @Override
    public void onTestSuccess(String testId, String testName, long durationMs) {
        if (durationMs > 30_000) {
            Reporter.log("Slow test: " + testName + " took " + durationMs / 1000 + " seconds", LogLevel.WARN);
        }
    }

    @Override
    public void onSuiteFinish(String suiteName) {
        Reporter.log("Opened browsers: " + OPENED.get(), LogLevel.INFO_BLUE);
    }
}
```

An error inside a plugin is written to the log and does not stop your tests.

## Register It

Create one text file for each interface that your class implements, and write the full name of the class into it:

```
src/main/resources/META-INF/services/
├── Ellithium.core.spi.TestLifecyclePlugin      # content: plugins.SlowTestPlugin
└── Ellithium.core.spi.DriverLifecyclePlugin    # content: plugins.SlowTestPlugin
```

Ellithium finds these files by itself. It creates one object for each file, so keep shared values in `static` fields, as in the example.

You can also register a plugin in code, before the tests start:

```java
import Ellithium.core.spi.PluginRegistry;

PluginRegistry.getInstance().registerPlugin(new SlowTestPlugin());
```

## Order and Switches

```java
@Override
public int getOrder() {
    return 10;   // lower numbers are called first, the default is 0
}

@Override
public boolean isEnabled() {
    return !"false".equals(System.getenv("SLOW_TEST_REPORT"));
}
```

`onInitialize()` is called once when the plugin is loaded, and `onShutdown()` at the end of the run.
