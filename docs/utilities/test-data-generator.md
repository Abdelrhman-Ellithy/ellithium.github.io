---
sidebar_position: 9
---

# Test Data Generator

`TestDataGenerator` creates random test data: people, addresses, cards, dates, limits and invalid values. It needs no other library.

The data cannot reach a real person: e-mail addresses and websites use reserved names such as `example.com`, and phone numbers use the fictional 555-01xx range.

## Repeat the Same Values

```java
TestDataGenerator.setSeed(42);
String first = TestDataGenerator.getRandomFullName();

TestDataGenerator.setSeed(42);
String again = TestDataGenerator.getRandomFullName();   // the same name

TestDataGenerator.clearSeed();                          // random again
```

A seed works for the current thread, and helps you to repeat a failed test. Values with "unique" in their name are always new.

## Personal Information

```java
// Generate random names
String fullName = TestDataGenerator.getRandomFullName();
String firstName = TestDataGenerator.getRandomFirstName();
String lastName = TestDataGenerator.getRandomLastName();
String funnyName = TestDataGenerator.getRandomFunnyName();
String username = TestDataGenerator.getRandomUsername();

// Generate contact information
String email = TestDataGenerator.getRandomEmail();
String phoneNumber = TestDataGenerator.getRandomPhoneNumber();
String website = TestDataGenerator.getRandomWebsite();

// Generate personal identifiers
String birthDate = TestDataGenerator.getRandomBirthDate();
String password = TestDataGenerator.getRandomPassword();

// 12 to 16 characters with capital letters, digits and special characters
String strongPassword = TestDataGenerator.getRandomPassword(12, 16, true, true, true);

// Never the same value twice, for example to register a new user
String uniqueEmail = TestDataGenerator.getUniqueEmail();
String uniqueUsername = TestDataGenerator.getUniqueUsername();

// A person whose values belong together
TestDataGenerator.Person person = TestDataGenerator.getRandomPerson();
String personEmail = person.email();
String personCity = person.city();

// An adult, born 18 to 65 years ago
LocalDate adultBirthDate = TestDataGenerator.getRandomBirthDate(18, 65);
```

## Limits and Invalid Values

These values find more defects than random ones:

```java
// One below, on and one above each limit: 0, 1, 2, 99, 100, 101
List<Long> quantities = TestDataGenerator.getBoundaryNumbers(1, 100);

// Texts with 0, 1, 2, 49, 50 and 51 characters
List<String> names = TestDataGenerator.getBoundaryStrings(1, 50);

// E-mail addresses that a form must reject
List<String> invalidEmails = TestDataGenerator.getInvalidEmails();

// Accents, Arabic, emoji and other texts that often break a form
List<String> specialTexts = TestDataGenerator.getSpecialTexts();

// Texts that must be stored or rejected, but never executed
List<String> sqlTexts = TestDataGenerator.getSqlInjectionTexts();
List<String> scriptTexts = TestDataGenerator.getScriptInjectionTexts();
```

## Numbers and Texts

```java
int amount = TestDataGenerator.getRandomInt(1, 10);
double price = TestDataGenerator.getRandomDouble(1.0, 99.99, 2);   // two decimals
boolean active = TestDataGenerator.getRandomBoolean();

String code = TestDataGenerator.getRandomAlphanumeric(8);
String id = TestDataGenerator.getRandomUUID();

// # becomes a digit, ? a capital letter
String invoice = TestDataGenerator.getRandomFromTemplate("INV-####-??");

// One of your own values
String role = TestDataGenerator.pickRandom("ADMIN", "EDITOR", "VIEWER");
```

## Date and Time

```java
// Get current timestamp in yyyy-MM-dd-h-m-ssa format
String timestamp = TestDataGenerator.getTimeStamp();

// Get current date in yyyy-MM-dd format
String date = TestDataGenerator.getDayDateStamp();

// A date in the next or the last 30 days
LocalDate checkIn = TestDataGenerator.getRandomFutureDate(30);
LocalDate lastVisit = TestDataGenerator.getRandomPastDate(30);
```

## Address Information

```java
// Generate full address
String address = TestDataGenerator.getRandomAddress();

// Generate address components
String buildingNumber = TestDataGenerator.getRandomBuildingNumber();
String streetName = TestDataGenerator.getRandomStreetName();
String streetAddress = TestDataGenerator.getRandomStreetAddress();
String city = TestDataGenerator.getRandomCity();
String state = TestDataGenerator.getRandomState();
String zipCode = TestDataGenerator.getRandomZipCode();
String country = TestDataGenerator.getRandomCountry();
String countryCode = TestDataGenerator.getRandomCountryCode();

// Generate geographic coordinates
String latitude = TestDataGenerator.getRandomLatitude();
String longitude = TestDataGenerator.getRandomLongitude();
String timeZone = TestDataGenerator.getRandomTimeZone();
```

## Financial Information

```java
// Generate credit card data
String creditCardNumber = TestDataGenerator.getRandomCreditCardNumber();
String creditCardExpiry = TestDataGenerator.getRandomCreditCardExpiry();
String visa = TestDataGenerator.getRandomCreditCardNumber(TestDataGenerator.CardType.VISA);
String visaCvv = TestDataGenerator.getRandomCreditCardCvv(TestDataGenerator.CardType.VISA);

// Generate banking information
String bankAccountNumber = TestDataGenerator.getRandomBankAccountNumber();
String germanIban = TestDataGenerator.getRandomBankAccountNumber("DE");
String swiftCode = TestDataGenerator.getRandomSWIFTCode();

// Generate currency information
String currencyCode = TestDataGenerator.getRandomCurrencyCode();
String currencyName = TestDataGenerator.getRandomCurrencyName();
```

## Business Information

```java
// Generate company data
String company = TestDataGenerator.getRandomCompany();
String companyIndustry = TestDataGenerator.getRandomCompanyIndustry();
String companyCatchPhrase = TestDataGenerator.getRandomCompanyCatchPhrase();
String jobTitle = TestDataGenerator.getRandomJobTitle();
String department = TestDataGenerator.getRandomDepartment();

// Generate product information
String productName = TestDataGenerator.getRandomProductName();
String productPrice = TestDataGenerator.getRandomProductPrice();
String productMaterial = TestDataGenerator.getRandomProductMaterial();
```

## Internet and Technology

```java
// Generate network information
String ipAddress = TestDataGenerator.getRandomIPAddress();
String ipv6Address = TestDataGenerator.getRandomIPv6Address();
String macAddress = TestDataGenerator.getRandomMacAddress();
String userAgent = TestDataGenerator.getRandomUserAgent();
```

## Education and Medicine

```java
// Generate education data
String university = TestDataGenerator.getRandomUniversity();
String degree = TestDataGenerator.getRandomDegree();

// Generate medical data
String medicineName = TestDataGenerator.getMedicineName();
```

## Miscellaneous Data

```java
// Generate color and animal names
String color = TestDataGenerator.getRandomColor();
String animal = TestDataGenerator.getRandomAnimal();

// Generate text content
String sentence = TestDataGenerator.getRandomSentence();
String paragraph = TestDataGenerator.getRandomParagraph();
String quote = TestDataGenerator.getRandomQuote();

// Generate book title
String book = TestDataGenerator.getRandomBook();

// Generate country flag emoji
String countryFlag = TestDataGenerator.getRandomCountryFlagEmoji();
```

## Good Practice

1. **Create the value once.** Keep it in a variable and use the same variable for the input and for the check.
2. **Set a seed to repeat a failure.** The log shows which kind of value was created, not the value itself.
3. **Use unique values for new accounts.** A random e-mail address can appear twice in a long run, `getUniqueEmail()` cannot.
4. **Use limits for rules.** If a field allows 1 to 50 letters, test it with `getBoundaryStrings(1, 50)`.
