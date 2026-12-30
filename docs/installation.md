---
sidebar_position: 2
---

# Installation

Set up Ellithium in your Java project in three steps.

## Prerequisites

- Java Development Kit (JDK) 25
- Maven 3.9.9 or newer
- An IDE, for example IntelliJ IDEA or VS Code

## Step 1: Configure `pom.xml`

The newest version is listed on [Maven Central](https://central.sonatype.com/artifact/io.github.abdelrhman-ellithy/ellithium).

```xml
<properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    <ellithium.version>3.4.0</ellithium.version>
</properties>

<dependencies>
    <dependency>
        <groupId>io.github.abdelrhman-ellithy</groupId>
        <artifactId>ellithium</artifactId>
        <version>${ellithium.version}</version>
    </dependency>
</dependencies>

<build>
    <plugins>
        <plugin>
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-compiler-plugin</artifactId>
            <version>3.15.0</version>
        </plugin>
        <plugin>
            <!-- Starts reports, video and healing -->
            <groupId>org.apache.maven.plugins</groupId>
            <artifactId>maven-surefire-plugin</artifactId>
            <version>3.5.6</version>
            <configuration>
                <testFailureIgnore>true</testFailureIgnore>
                <properties>
                    <property>
                        <name>listener</name>
                        <value>Ellithium.core.execution.listener.CustomTestNGListener</value>
                    </property>
                </properties>
            </configuration>
        </plugin>
        <plugin>
            <!-- Creates the settings files on the first run -->
            <groupId>org.codehaus.mojo</groupId>
            <artifactId>exec-maven-plugin</artifactId>
            <version>3.6.3</version>
            <executions>
                <execution>
                    <id>initialize</id>
                    <phase>initialize</phase>
                    <goals>
                        <goal>java</goal>
                    </goals>
                    <configuration>
                        <mainClass>Ellithium.core.execution.Internal.Loader.StartUpLoader</mainClass>
                        <includePluginDependencies>true</includePluginDependencies>
                        <classpathScope>compile</classpathScope>
                    </configuration>
                </execution>
            </executions>
        </plugin>
    </plugins>
    <resources>
        <resource>
            <directory>src/main/resources/properties</directory>
        </resource>
    </resources>
</build>
```

| Part | Why it is needed |
| --- | --- |
| Surefire `listener` | Starts reports, video and healing. Without it they never run. |
| `StartUpLoader` | Creates the settings files on the first run and adds new settings after an upgrade. |
| `resources` | Makes the settings files available to your tests. |

`testFailureIgnore` lets the build finish its report after a failed test. Remove it where a failed test must stop the build, for example in a pipeline.

## Step 2: Write a Test

Create `src/test/java/LoginTests.java`:

```java
import Ellithium.Utilities.assertion.AssertionExecutor;
import Ellithium.Utilities.interactions.DriverActions;
import Ellithium.core.driver.DriverFactory;
import Ellithium.core.driver.LocalDriverConfig;
import Ellithium.core.driver.LocalDriverType;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;

public class LoginTests {
    private DriverActions<WebDriver> actions;

    @BeforeClass
    public void openBrowser() {
        WebDriver driver = DriverFactory.getNewDriver(new LocalDriverConfig(LocalDriverType.Chrome));
        actions = new DriverActions<>(driver);
    }

    @AfterClass(alwaysRun = true)
    public void closeBrowser() {
        DriverFactory.quitDriver();
    }

    @Test
    public void validUserSeesTheSecureArea() {
        actions.navigation().navigateToUrl("https://the-internet.herokuapp.com/login");
        actions.elements().sendData(By.id("username"), "tomsmith");
        actions.elements().sendData(By.id("password"), "SuperSecretPassword!");
        actions.elements().clickOnElement(By.cssSelector("button[type='submit']"));

        String message = actions.elements().getText(By.id("flash"));
        AssertionExecutor.hard.assertContains(message, "You logged into a secure area!");
    }
}
```

## Step 3: Run It

```bash
mvn clean test
```

The first run creates:

| Folder | Content |
| --- | --- |
| `src/main/resources/properties` | The [settings files](/utilities/property-files) |
| `Test-Output` | Reports, logs, screenshots and videos |
| `.claude/skills/ellithium` and `.agents/skills/ellithium` | A guide for AI coding agents |

## Database Libraries

SQLite comes with Ellithium. If your tests use another database, add its library to your own `pom.xml`. See [Database Testing](/database-testing#database-libraries). Without database tests there is nothing to add.

## AI Coding Agents

The first run adds the Ellithium skill to your project, if it is not there yet:

| Folder | Read by |
| --- | --- |
| `.claude/skills/ellithium` | Claude Code, GitHub Copilot |
| `.agents/skills/ellithium` | Codex, Gemini CLI, GitHub Copilot |

A copy that is already there is never changed. After an upgrade, delete it to get the new one. To turn this off, set `ellithium.agentSkill.enabled=false` in `config.properties`.

## Upgrading from 3.3.0

1. **Change the version** in your `pom.xml` to `3.4.0`.

2. **Add your database library**, if your tests use a database other than SQLite. See [Database Libraries](/database-testing#database-libraries).

3. **Check your AI settings.** Your `ai-config.properties` keeps its old values, and only new keys are added. These defaults changed:

   | Key | 3.3.0 | 3.4.0 |
   | --- | --- | --- |
   | `ai.tier1.enabled` | `false` | `true` |
   | `ai.healing.tier3BaselineMatchFloor` | `0.40` | `0.10` |
   | `ai.llm.healMaxWaitMs` | `5000` | `15000` |

   Set `ai.tier1.enabled=true`, so that healing can use the stored fingerprints.

4. **Expect real errors.** Some methods used to log an error and return an empty result, so a test could pass without its data. They now throw:

   | Before | Now |
   | --- | --- |
   | A CSV, Excel, JSON, text or PDF helper returned an empty result, `null`, `0` or `false` for a missing or broken file | `FileHelperException` |
   | `executeQuery` returned an empty result and `getRowCount` returned 0 for a missing table | `SQLRuntimeException` |
   | `createTable` returned normally although its SQL was wrong | `SQLRuntimeException` |
   | Redis, MongoDB and Couchbase methods returned `null`, `false` or an empty result without a connection | `NoSQLRuntimeException` |

   A value that is not there is still no error. Checks such as `isValidJson` and `isHealthy` still answer `false`.

5. **Add a library that Ellithium no longer brings**, only if your own code uses it directly: `com.github.javafaker:javafaker`, `com.slack.api:slack-api-client`, `com.sun.mail:javax.mail` or `io.qameta.allure:allure-cucumber7-jvm`.
