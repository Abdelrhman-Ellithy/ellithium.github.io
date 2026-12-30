---
sidebar_position: 1
id: index
title: Ellithium Utilities
slug: /utilities
---

# Ellithium Utilities

The Ellithium framework provides a comprehensive set of utility libraries that simplify common test automation tasks. These utilities make it easier to handle data, files, assertions, and system interactions in your test code.

## Available Utilities

### Data Processing

| Utility | Description |
|---------|-------------|
| [JSON Helper](/utilities/json-helper) | Manipulate, read, and validate JSON data with support for nested structures, arrays, and complex operations. |
| [Excel Helper](/utilities/excel-helper) | Read and write Excel files using Apache POI with support for multiple sheets, formatting, and data manipulation. |
| [CSV Helper](/utilities/csv-helper) | Process CSV files with methods for reading, writing, filtering, and transforming tabular data. |
| [Text Helper](/utilities/text-helper) | Handle plain text file operations including reading, writing, searching, and manipulating content. |
| [PDF Helper](/utilities/pdf-helper) | Extract text, manipulate pages, and validate content in PDF documents using Apache PDFBox. |
| [Property Helper](/utilities/property-helper) | Manage Java properties files with order preservation and enhanced functionality. |

### System Integration

| Utility | Description |
|---------|-------------|
| [JAR Extractor](/utilities/jar-extractor) | Extract content from JAR files securely with protection against common vulnerabilities. |
| [Command Executor](/utilities/command-executor) | Run OS commands with cross-platform support for Windows, macOS, and Linux. |

### Test Support

| Utility | Description |
|---------|-------------|
| [Test Data Generator](/utilities/test-data-generator) | Generate realistic test data for various domains including personal info, addresses, and business data. |
| [Assertion Executor](/utilities/assertion-executor) | Perform advanced assertions with detailed logging, supporting both hard and soft assertion modes. |
| [Configuration Properties](./property-files.md) | Configure framework behavior through property files for logging, reporting, and execution settings. |

## Good to Know

- Every operation is written to the Ellithium log and report.
- The file helpers throw a `FileHelperException` when a file is missing or broken. Only `PropertyHelper` returns `null`.
- The helpers can be used in parallel tests.

## Using Utilities in Your Tests

```java
import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.Utilities.generators.TestDataGenerator;
import Ellithium.Utilities.helpers.JsonHelper;
import org.testng.annotations.Test;

import java.util.List;
import java.util.Map;

public class SavedUserTest {
    @Test
    public void savedUserIsInTheFile() {
        String file = "Test-Output/users-" + TestDataGenerator.getRandomUUID() + ".json";
        String email = TestDataGenerator.getUniqueEmail();

        JsonHelper.setJsonData(file, List.of(Map.of("email", email)));

        String saved = JsonHelper.getJsonData(file).getFirst().get("email");
        AssertionExecutor.hard.assertEquals(saved, email, "saved e-mail address");
    }
}
```

Configure the framework through the [property files](./property-files.md).
