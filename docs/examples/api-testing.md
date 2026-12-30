---
sidebar_position: 2
title: API Testing
id: api-testing
---

# API Testing Examples

Use Rest Assured as usual. The requests and the answers appear in the report, and passwords and tokens are hidden there.

## Booking API

This example tests the public practice API [Restful Booker](https://restful-booker.herokuapp.com). The user name and the password are published there for everyone.

```java
package apis;

import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.Utilities.generators.TestDataGenerator;
import io.restassured.builder.RequestSpecBuilder;
import io.restassured.http.ContentType;
import io.restassured.response.Response;
import io.restassured.specification.RequestSpecification;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

import java.time.LocalDate;
import java.util.Map;

import static io.restassured.RestAssured.given;

public class BookingApiTests {
    private RequestSpecification api;
    private String token;

    @BeforeClass
    public void logIn() {
        api = new RequestSpecBuilder()
                .setBaseUri("https://restful-booker.herokuapp.com")
                .setContentType(ContentType.JSON)
                .setAccept(ContentType.JSON)
                .build();

        Response response = given().spec(api)
                .body(Map.of("username", "admin", "password", "password123"))
                .post("/auth");
        token = response.jsonPath().getString("token");
        AssertionExecutor.hard.assertNotNull(token, "token");
    }

    /** Every test creates its own booking, so the tests do not depend on each other. */
    private int createBooking(String firstName, int price) {
        LocalDate checkIn = TestDataGenerator.getRandomFutureDate(30);
        Response response = given().spec(api)
                .body(Map.of(
                        "firstname", firstName,
                        "lastname", TestDataGenerator.getRandomLastName(),
                        "totalprice", price,
                        "depositpaid", true,
                        "bookingdates", Map.of(
                                "checkin", checkIn.toString(),
                                "checkout", checkIn.plusDays(3).toString()),
                        "additionalneeds", "Breakfast"))
                .post("/booking");
        AssertionExecutor.hard.assertEquals(response.statusCode(), 200, "status of the new booking");
        return response.jsonPath().getInt("bookingid");
    }

    @Test
    public void newBookingCanBeRead() {
        String firstName = TestDataGenerator.getRandomFirstName();
        int id = createBooking(firstName, 999);

        Response response = given().spec(api).get("/booking/" + id);

        AssertionExecutor.hard.assertEquals(response.statusCode(), 200, "status");
        AssertionExecutor.hard.assertEquals(response.jsonPath().getString("firstname"), firstName, "first name");
        AssertionExecutor.hard.assertEquals(response.jsonPath().getInt("totalprice"), 999, "price");
    }

    @Test
    public void priceCanBeChanged() {
        int id = createBooking(TestDataGenerator.getRandomFirstName(), 100);

        Response response = given().spec(api)
                .cookie("token", token)
                .body(Map.of("totalprice", 1500))
                .patch("/booking/" + id);

        AssertionExecutor.hard.assertEquals(response.statusCode(), 200, "status");
        AssertionExecutor.hard.assertEquals(response.jsonPath().getInt("totalprice"), 1500, "new price");
    }

    @Test
    public void deletedBookingIsGone() {
        int id = createBooking(TestDataGenerator.getRandomFirstName(), 100);

        Response deleted = given().spec(api).cookie("token", token).delete("/booking/" + id);
        AssertionExecutor.hard.assertEquals(deleted.statusCode(), 201, "status of the delete request");

        Response response = given().spec(api).get("/booking/" + id);
        AssertionExecutor.hard.assertEquals(response.statusCode(), 404, "status after the deletion");
    }
}
```

## Your Own API with a Token

Keep the address and the token outside the code, for example in environment variables:

```java
package apis;

import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.Utilities.generators.TestDataGenerator;
import io.restassured.response.Response;
import org.testng.annotations.Test;

import java.util.Map;

import static io.restassured.RestAssured.given;

public class UserApiTests {

    @Test
    public void newUserIsCreated() {
        String email = TestDataGenerator.getUniqueEmail();

        Response response = given()
                .baseUri(System.getenv("API_URL"))
                .header("Authorization", "Bearer " + System.getenv("API_TOKEN"))
                .contentType("application/json")
                .body(Map.of("name", "Test User", "email", email))
                .post("/users");

        AssertionExecutor.hard.assertEquals(response.statusCode(), 201, "status");
        AssertionExecutor.hard.assertEquals(response.jsonPath().getString("email"), email, "e-mail address");
    }

    @Test
    public void requestWithoutTokenIsRejected() {
        Response response = given().baseUri(System.getenv("API_URL")).get("/users");

        AssertionExecutor.hard.assertEquals(response.statusCode(), 401, "status without a token");
    }
}
```

## What the Examples Show

1. **Independent tests.** Each test creates the data it needs, so it can run alone and in parallel.
2. **New data every time.** `getUniqueEmail()` prevents conflicts with earlier runs.
3. **More than the status.** A test also checks the content of the answer.
4. **The negative case.** A request without a token must be rejected.

To share a token or an id between test classes, use the [`Environment`](/api-testing#environment-postman-like) class.
