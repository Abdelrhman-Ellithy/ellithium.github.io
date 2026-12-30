---
sidebar_position: 5
title: Helper Utilities
id: helpers
---

# Helper Utilities Examples

These tests work with files in the `target` folder and run without any preparation.

## JSON

```java
package helpers;

import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.Utilities.helpers.JsonHelper;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;

public class JsonExampleTests {
    private String users;
    private String profile;

    @BeforeMethod
    public void createFiles() throws IOException {
        Path folder = Files.createTempDirectory(Files.createDirectories(Path.of("target")), "json");
        users = folder.resolve("users.json").toString();
        profile = folder.resolve("profile.json").toString();
        Files.writeString(Path.of(profile), """
                {
                  "name": "Test User",
                  "address": { "city": "Cairo" },
                  "roles": ["EDITOR"]
                }""");
    }

    @Test
    public void savedRowsCanBeRead() {
        JsonHelper.setJsonData(users, List.of(
                Map.of("name", "Test User", "role", "ADMIN"),
                Map.of("name", "Second User", "role", "EDITOR")));

        List<Map<String, String>> saved = JsonHelper.getJsonData(users);

        AssertionExecutor.hard.assertEquals(saved.size(), 2, "number of users");
        AssertionExecutor.hard.assertEquals(saved.get(0).get("role"), "ADMIN", "role of the first user");
    }

    @Test
    public void nestedValueCanBeChanged() {
        JsonHelper.modifyInNestedPath(profile, List.of("address", "city"), "Benha");

        AssertionExecutor.hard.assertEquals(
                JsonHelper.getValueFromNestedPath(profile, List.of("address", "city")), "Benha", "city");
        AssertionExecutor.hard.assertEquals(JsonHelper.getJsonKeyValue(profile, "name"), "Test User", "name");
    }

    @Test
    public void valueIsAddedToAnArray() {
        JsonHelper.appendToJsonArray(profile, List.of("roles"), "ADMIN");

        AssertionExecutor.hard.assertTrue(
                JsonHelper.arrayContainsValue(profile, List.of("roles"), "ADMIN"), "new role is in the file");
    }
}
```

## Excel

```java
package helpers;

import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.Utilities.helpers.ExcelHelper;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;

public class ExcelExampleTests {
    private static final String SHEET = "Employees";
    private String file;

    @BeforeMethod
    public void createFile() throws IOException {
        Path folder = Files.createTempDirectory(Files.createDirectories(Path.of("target")), "excel");
        file = folder.resolve("employees.xlsx").toString();
        ExcelHelper.setExcelData(file, SHEET, List.of(
                Map.of("Name", "Test User", "Department", "Sales"),
                Map.of("Name", "Second User", "Department", "Support")));
    }

    @Test
    public void rowsCanBeRead() {
        List<Map<String, String>> rows = ExcelHelper.getExcelData(file, SHEET);

        AssertionExecutor.hard.assertEquals(rows.size(), 2, "number of employees");
        AssertionExecutor.hard.assertEquals(rows.get(0).get("Department"), "Sales", "department");
    }

    @Test
    public void rowsCanBeAdded() {
        ExcelHelper.appendData(file, SHEET, List.of(Map.of("Name", "Third User", "Department", "Sales")));

        AssertionExecutor.hard.assertEquals(ExcelHelper.getExcelData(file, SHEET).size(), 3, "number of employees");
    }

    @Test
    public void newSheetIsEmpty() {
        ExcelHelper.createSheet(file, "Archive");

        AssertionExecutor.hard.assertTrue(ExcelHelper.isSheetEmpty(file, "Archive"), "new sheet is empty");
        AssertionExecutor.hard.assertEquals(ExcelHelper.getExcelData(file, SHEET).size(), 2, "old sheet is unchanged");
    }
}
```

## CSV

```java
package helpers;

import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.Utilities.helpers.CSVHelper;
import org.testng.annotations.BeforeMethod;
import org.testng.annotations.Test;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;

public class CsvExampleTests {
    private String file;

    @BeforeMethod
    public void createFile() throws IOException {
        Path folder = Files.createTempDirectory(Files.createDirectories(Path.of("target")), "csv");
        file = folder.resolve("orders.csv").toString();
        Files.writeString(Path.of(file), """
                id,customer,status
                1,Test User,PAID
                2,Second User,OPEN
                3,Test User,OPEN
                """);
    }

    @Test
    public void rowsCanBeFiltered() {
        List<Map<String, String>> open = CSVHelper.filterData(file, Map.of("customer", "Test User", "status", "OPEN"));

        AssertionExecutor.hard.assertEquals(open.size(), 1, "open orders of the test user");
        AssertionExecutor.hard.assertEquals(open.get(0).get("id"), "3", "order id");
    }

    @Test
    public void oneCellCanBeChanged() {
        // row 1 is the second data row, the first one has the number 0
        CSVHelper.writeCell(file, 1, "status", "PAID");

        AssertionExecutor.hard.assertEquals(CSVHelper.readCell(file, 1, "status"), "PAID", "status of order 2");
    }

    @Test
    public void rowsCanBeCounted() {
        AssertionExecutor.hard.assertEquals(CSVHelper.getRowCount(file), 3, "number of orders");
        AssertionExecutor.hard.assertEquals(CSVHelper.findDuplicateEntries(file, "customer"), List.of("Test User"), "customers with several orders");
    }
}
```

## Test Data

```java
package helpers;

import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.Utilities.generators.TestDataGenerator;
import org.testng.annotations.DataProvider;
import org.testng.annotations.Test;

public class NameRuleTests {

    /** Stands for your application: a form, an API call or a class. */
    private static boolean accepted(String name) {
        return name.matches("[a-z]{1,50}");
    }

    @DataProvider
    public Object[][] names() {
        return TestDataGenerator.getBoundaryStrings(1, 50).stream()
                .map(name -> new Object[]{name, name.length() >= 1 && name.length() <= 50})
                .toArray(Object[][]::new);
    }

    @Test(dataProvider = "names")
    public void onlyOneToFiftyLettersAreAccepted(String name, boolean expected) {
        AssertionExecutor.hard.assertEquals(accepted(name), expected, "a name with " + name.length() + " letters");
    }
}
```

`Map.of` has no fixed order, so the columns of a new file can have any order. If the order matters, for example for `validateFileStructure`, fill a `LinkedHashMap`.

All methods are described on the [utility pages](/utilities).
