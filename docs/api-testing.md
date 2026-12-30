---
sidebar_position: 7
---

# API Testing

Ellithium uses Rest Assured directly for API testing. There is no custom request/response wrapper. The framework adds:
- Every request and every answer in the report
- Hidden passwords and tokens in the log and the report
- A Postman-like `Environment` utility for variables per test suite

## Quick Start with Rest Assured

```java
import io.restassured.RestAssured;
import io.restassured.http.ContentType;
import io.restassured.response.Response;

import static io.restassured.RestAssured.given;

// Base URI (typically in @BeforeClass)
RestAssured.baseURI = "https://api.example.com";

// Simple GET
Response getResp = given()
    .when()
    .get("/users");

// POST with JSON body
String payload = """
        {
            "name": "Test User",
            "email": "test.user@example.com"
        }
        """;
Response postResp = given()
    .contentType(ContentType.JSON)
    .body(payload)
    .when()
    .post("/users");
```

Check the answer with [`AssertionExecutor`](/utilities/assertion-executor), so every check appears in the report:

```java
AssertionExecutor.hard.assertEquals(postResp.statusCode(), 201, "status");
AssertionExecutor.hard.assertEquals(postResp.jsonPath().getString("name"), "Test User", "name");
```

## What Ellithium Adds

- Request logging: method, URL, path/query params, headers, cookies, and body
- Response logging: status code, headers/cookies, time, and body
- Sensitive data handling: automatic obfuscation for known fields (e.g., password, token)
- Report integration: all above are attached as steps in the execution report

You keep using Rest Assured methods as-is; the framework enriches logs and report outputs.

## Environment (Postman-like)

Use `Ellithium.core.API.Environment` to store and reuse variables (similar to Postman environments). The values of a run are saved in `target/test-output/environments/<envName>.json`. If the file `src/test/resources/TestData/Environments/<envName>.json` exists, its values are the start values.

To use another folder, set the system property `ellithium.env.dir`.

Common operations:
```java
import Ellithium.core.API.Environment;

Environment env = new Environment("Staging");

// Set values
env.set("baseUrl", "https://api.example.com");
env.set("token", "<jwt>");
env.set("retries", 3);

// Get values (typed)
String baseUrl = env.get("baseUrl");
int retries = env.get("retries", Integer.class);
boolean featureOn = env.get("featureOn", Boolean.class);

// Utilities
env.remove("token");
boolean hasToken = env.has("token");
```

The values are saved as plain text. Never write a real password or token into the file with the start values, because that file is in your Git repository.

## Example: Share a Token Between Tests

```java
package apis;

import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.Utilities.generators.TestDataGenerator;
import Ellithium.core.API.Environment;
import io.restassured.builder.RequestSpecBuilder;
import io.restassured.http.ContentType;
import io.restassured.response.Response;
import io.restassured.specification.RequestSpecification;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import java.util.Map;

import static io.restassured.RestAssured.given;

public class ContactApiTests {
    private Environment env;
    private RequestSpecification api;

    @BeforeClass
    public void logIn() {
        env = new Environment("Staging");
        api = new RequestSpecBuilder()
                .setBaseUri(System.getenv("API_URL"))
                .setContentType(ContentType.JSON)
                .build();

        Response response = given().spec(api)
                .body(Map.of("email", System.getenv("API_USER"), "password", System.getenv("API_PASSWORD")))
                .post("/users/login");

        AssertionExecutor.hard.assertEquals(response.statusCode(), 200, "status of the login");
        env.set("token", response.jsonPath().getString("token"));
    }

    @AfterClass(alwaysRun = true)
    public void removeToken() {
        env.remove("token");
    }

    @Test
    public void newContactIsSaved() {
        String email = TestDataGenerator.getUniqueEmail();

        Response response = given().spec(api)
                .header("Authorization", "Bearer " + env.get("token"))
                .body(Map.of("firstName", "Test", "lastName", "User", "email", email))
                .post("/contacts");

        AssertionExecutor.soft soft = new AssertionExecutor.soft();
        soft.assertEquals(response.statusCode(), 201, "status");
        soft.assertEquals(response.jsonPath().getString("email"), email, "e-mail address");
        soft.assertAll();
    }
}
```

More complete tests are on the [API examples](/examples/api-testing) page.

## Headers, Auth, and Files (Rest Assured)

- Headers/cookies/params: use Rest Assured (`header`, `headers`, `cookie`, `queryParam`, etc.)
- Auth: Basic/Bearer/OAuth2 via Rest Assured
- File upload/download: use Rest Assured multipart and response file save APIs

Ellithium does not replace any of these; it only logs and reports them with sensitive-field masking. 
