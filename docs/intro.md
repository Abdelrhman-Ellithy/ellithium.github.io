---
sidebar_position: 1
slug: /intro
---

# Ellithium Framework

Ellithium is a Java framework for automated web, mobile, API and database tests. It puts waiting, retries, reports, screenshots, video and self-healing locators around Selenium, Appium and Rest Assured, so a test only says what to do and what to check. It works with TestNG and with Cucumber.

:::info Official Recognition
**Ellithium is officially recognized in the [Selenium Ecosystem](https://www.selenium.dev/ecosystem/#frameworks) as a recommended test automation framework.**
:::

## What's New in 3.4.0

**Self-healing**

- **Better without a stored fingerprint.** Ellithium now also searches the iframes of the page, and uses the words of the locator, the action and the names in your page object.
- **Declines more carefully.** A repair is accepted only if the chance that it is right is high enough. You can [set how careful it is](/ai/self-healing#how-careful-tier-2-is).
- **Tier 1 is on by default.** It compares the page with the fingerprint that was saved when the locator last worked.
- **The language model only chooses.** It may pick one of the elements that Ellithium found, or decline.

**Test data and helpers**

- **Own test data generator.** It has more than 30 new methods, for example for [limits and invalid values](/utilities/test-data-generator#limits-and-invalid-values), and can repeat the same values with a seed.
- **Clear errors.** Missing files, broken files and database errors stop the test with a message, instead of returning an empty result.

**Databases**

- **Only what you need.** SQLite is built in. The library of another database is [added only if you use it](/database-testing#database-libraries), and a missing one is named in the error message.

**AI coding agents**

- **A skill inside Ellithium.** The first run adds a short guide to your project, so an AI coding agent [writes correct Ellithium code](/installation#ai-coding-agents).

**Libraries:** Selenium 4.55, Appium client 11.1, REST Assured 6.3, Cucumber 8.1, TestNG 7.13 and Allure 3.2.

Do you use an older version? Read [Upgrading from 3.3.0](/installation#upgrading-from-330).

## Supported Testing Platforms

|Web |Mobile| API|Database|
| :---: |:---: |:---: |:---: |
| ✅  |✅  |✅   |✅  |

## Supported Databases

|Mongo | Couchbase |Redis | MySQL| SQL Server | Oracle | IBM DB2| PostgreSQL|SQLite |
| :---: |:---: |:---: |:---: |:---: |:---: |:---: |:---: |:---: |
| ✅  |✅  |✅   |✅  |✅  |✅  |✅   |✅  |✅  |

SQLite comes with Ellithium. For any other database, [add its library to your project](/database-testing#database-libraries). Without database tests there is nothing to add.

## Key Features

|BDD Support|Parallel Execution|Cross-Browser Testing|Headless Testing|Logging|Screenshots|User Stories|Reporting|CLI Interface|Synchronization|CI/CD|Test Data|
|:--------:|:--------:|:--------:|:------:|:------:|:------:|:------:|:-----:|:------:|:-----:|:-----:|:-----:|
|✅        |✅         |✅         |✅        |✅      |✅       |✅       |✅      |✅       |✅       |✅       |✅       |

## Framework Highlights

### Unified API for Different Platforms

Ellithium provides a consistent API for all testing platforms, making it easy to switch between web, mobile, API, and database testing without learning new concepts.

### Thread-Safe Driver Management

Every test thread has its own browser, so tests can run in parallel. With [`@WithDriver`](/driverfactory#declarative-test-fixtures-withdriver), a test gets its browser as a parameter and Ellithium closes it afterwards.

### Powerful Synchronization

The `DriverActions` class handles all synchronization challenges with flexible timeout management and intelligent waits.

### Network Actions

Change or replace the answers of your API inside the browser, and sign in to pages that ask for a password, with [Network Actions](/interactions/network-actions).

### Shadow DOM and Typed Locators

Find elements inside open shadow roots with `>>>` in a CSS selector, or with a [`TypedLocator`](/interactions/element-actions#structured-typed-locators-typedlocator).

### Self-Healing Locators

When a locator no longer finds its element, Ellithium compares the page with what it saved when the locator last worked, and then uses a small local model. A language model is optional and off by default. Read more in [Self-Healing](/ai/self-healing).

### Database Support

One way to work with nine SQL and NoSQL databases. Every query runs live against the database.

### BDD and Default Testing Modes

Choose between BDD testing with Cucumber for better stakeholder communication or default TestNG mode for more control.

### Rich Reporting

Detailed test reports with Allure, including screenshots, logs, and test data. Videos are created in the background, so the next test does not wait for them.

### Plugins

Run your own code when a browser opens or a test ends. See [Plugins](/plugins).

### Ready for AI Coding Agents

Ellithium brings its own skill, a short guide that teaches an AI coding agent the real classes and rules. The first `mvn clean test` [adds it to your project](/installation#ai-coding-agents).

## Comprehensive Utility Libraries

Ellithium comes with a rich set of utility libraries that simplify test automation tasks:

| Utility | Description |
|---------|-------------|
| [JSON Helper](/utilities/json-helper) | Manipulate and validate JSON data |
| [Excel Helper](/utilities/excel-helper) | Read and write Excel files with Apache POI |
| [CSV Helper](/utilities/csv-helper) | Process CSV files with ease |
| [Text Helper](/utilities/text-helper) | Handle plain text file operations |
| [PDF Helper](/utilities/pdf-helper) | Extract and validate PDF content |
| [Property Helper](/utilities/property-helper) | Manage Java properties files |
| [JAR Extractor](/utilities/jar-extractor) | Extract content from JAR files securely |
| [Command Executor](/utilities/command-executor) | Run OS commands cross-platform |
| [Test Data Generator](/utilities/test-data-generator) | Generate realistic test data |
| [Assertion Executor](/utilities/assertion-executor) | Advanced assertions with detailed logging |

## Powered By

- Selenium WebDriver
- REST Assured
- Cucumber
- TestNG
- Allure Reports
- Appium

[Get Started →](getting-started)
