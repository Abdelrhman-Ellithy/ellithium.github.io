---
sidebar_position: 2
---

# Getting Started

## Prerequisites

- Java Development Kit (JDK) 25
- Maven 3.9.9 or newer
- An IDE, for example IntelliJ IDEA

## Quick Start

### 1. Add the Dependency

```xml
<dependency>
    <groupId>io.github.abdelrhman-ellithy</groupId>
    <artifactId>ellithium</artifactId>
    <version>3.4.0</version>
</dependency>
```

### 2. Set Up the Project

The dependency alone is not enough: the reports and the healing start from two plugins. Copy the complete `pom.xml` from the [Installation](installation.md) page.

### 3. Run

```bash
mvn clean test
```

The first run creates the settings files in `src/main/resources/properties`. Reports, logs, screenshots and videos go to `Test-Output`.

## Next Steps

- [Create a driver](driverfactory) for a browser or a phone
- [Choose a testing mode](test-modes): Cucumber or TestNG
- [Configure self-healing](/ai/self-healing)
- [Use the utility libraries](utilities)

### Utility Essentials

```java
import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.Utilities.generators.TestDataGenerator;
import Ellithium.Utilities.helpers.JsonHelper;

// Generate test data
String name = TestDataGenerator.getRandomFullName();
String email = TestDataGenerator.getRandomEmail();

// Check values, every check appears in the report
AssertionExecutor.hard.assertContains(email, "@");

// Read test data from a file
List<Map<String, String>> testData = JsonHelper.getJsonData("src/test/resources/TestData/users.json");
```

[Learn more about utilities →](utilities)
