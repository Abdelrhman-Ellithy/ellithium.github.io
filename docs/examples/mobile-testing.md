---
sidebar_position: 4
title: Mobile Testing
id: mobile-testing
---

# Mobile Testing Examples

This example tests a notes app on Android. The app `com.example.notes` stands for your own app, so replace the ids with yours.

Before you start:

1. Install and start the Appium server.
2. Connect a device or start an emulator.

```
src/test/java/
├── mobile/
│   └── NotesTests.java
└── screens/
    └── NotesScreen.java
```

## Screen Object

```java
package screens;

import Ellithium.Utilities.interactions.DriverActions;
import io.appium.java_client.AppiumBy;
import io.appium.java_client.android.AndroidDriver;
import org.openqa.selenium.By;

public class NotesScreen {
    private final DriverActions<AndroidDriver> actions;

    private final By addButton = AppiumBy.id("com.example.notes:id/fab_add_note");
    private final By titleField = AppiumBy.id("com.example.notes:id/edit_title");
    private final By textField = AppiumBy.id("com.example.notes:id/edit_content");
    private final By saveButton = AppiumBy.id("com.example.notes:id/action_save");
    private final By searchIcon = AppiumBy.id("com.example.notes:id/action_search");
    private final By searchField = AppiumBy.id("com.example.notes:id/search_src_text");
    private final By deleteOption = AppiumBy.xpath("//android.widget.TextView[@text='Delete']");
    private final By confirmButton = AppiumBy.id("android:id/button1");

    public NotesScreen(AndroidDriver driver) {
        actions = new DriverActions<>(driver);
    }

    private static By note(String title) {
        return AppiumBy.xpath("//android.widget.TextView[@text='" + title + "']");
    }

    public void addNote(String title, String text) {
        actions.elements().clickOnElement(addButton);
        actions.elements().sendData(titleField, title);
        actions.elements().sendData(textField, text);
        actions.elements().clickOnElement(saveButton);
    }

    public void deleteNote(String title) {
        actions.mobileActions().longPress(note(title), 1.5);
        actions.elements().clickOnElement(deleteOption);
        actions.elements().clickOnElement(confirmButton);
        actions.waits().waitForElementToDisappear(note(title));
    }

    public void search(String text) {
        actions.elements().clickOnElement(searchIcon);
        actions.elements().sendData(searchField, text);
    }

    public boolean isShown(String title) {
        return actions.elements().isElementDisplayed(note(title));
    }
}
```

## Tests

```java
package mobile;

import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.Utilities.generators.TestDataGenerator;
import Ellithium.core.driver.DriverFactory;
import Ellithium.core.driver.MobileDriverConfig;
import Ellithium.core.driver.MobileDriverType;
import io.appium.java_client.android.AndroidDriver;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;
import screens.NotesScreen;

import java.net.MalformedURLException;
import java.net.URI;

public class NotesTests {
    private NotesScreen notes;
    private String title;

    /** A new session and a new title for every test, so the tests do not depend on each other. */
    @BeforeMethod
    public void openApp() throws MalformedURLException {
        AndroidDriver driver = DriverFactory.getNewDriver(
                new MobileDriverConfig(MobileDriverType.Android, URI.create("http://127.0.0.1:4723").toURL())
                        .setDeviceName("Pixel 8")
                        .setAppPackage("com.example.notes")
                        .setAppActivity("com.example.notes.MainActivity"));
        notes = new NotesScreen(driver);
        title = "Note " + TestDataGenerator.getRandomAlphanumeric(8);
    }

    @AfterMethod(alwaysRun = true)
    public void closeApp() {
        DriverFactory.quitDriver();
    }

    @Test
    public void newNoteIsInTheList() {
        notes.addNote(title, "Milk, eggs, bread");

        AssertionExecutor.hard.assertTrue(notes.isShown(title), "new note is in the list");
    }

    @Test
    public void noteCanBeFound() {
        notes.addNote(title, "Project plan");

        notes.search(title);

        AssertionExecutor.hard.assertTrue(notes.isShown(title), "note is in the search results");
    }

    @Test
    public void deletedNoteIsGone() {
        notes.addNote(title, "Old note");

        notes.deleteNote(title);

        AssertionExecutor.hard.assertFalse(notes.isShown(title), "deleted note is still in the list");
    }
}
```

## iOS

For iOS, create an `IOSDriver` and use iOS locators. The rest stays the same:

```java
IOSDriver driver = DriverFactory.getNewDriver(
    new MobileDriverConfig(MobileDriverType.IOS, URI.create("http://127.0.0.1:4723").toURL())
        .setDeviceName("iPhone 16")
        .setBundleId("com.example.notes"));
```

More options, gestures and cloud devices are on the [Mobile Testing](/mobile-testing) page.
