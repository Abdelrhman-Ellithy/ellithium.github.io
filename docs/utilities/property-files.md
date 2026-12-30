---
sidebar_position: 11
title: Configuration Properties
---

# Configuration Properties

All settings are in `src/main/resources/properties` of your project. The first `mvn clean test` creates the files. After an upgrade, new settings are added and your values stay.

## config.properties

```properties
retryCountOnFailure=0
defaultElementWaitTimeout=5
defaultElementPollingTime=50
recordGUITestExecution=true
attachRecordedGUITestExecutionToReport=true
attachRecordedGUITestExecutionToReportOnlyOnFailure=false
ellithium.progressbar.enabled=true
ellithium.progressbar.windowTitle.enabled=true
ellithium.agentSkill.enabled=true
```

| Property | Meaning | Default |
|----------|-------------|---------|
| `retryCountOnFailure` | How often a failed test runs again | 0 |
| `defaultElementWaitTimeout` | Seconds an action waits for its element | 5 |
| `defaultElementPollingTime` | Milliseconds between two looks | 50 |
| `recordGUITestExecution` | Record a video of web and mobile tests | true |
| `attachRecordedGUITestExecutionToReport` | Attach the video to the report | true |
| `attachRecordedGUITestExecutionToReportOnlyOnFailure` | Attach the video only when the test fails | false |
| `ellithium.progressbar.enabled` | Show the progress of the run in the terminal | true |
| `ellithium.progressbar.windowTitle.enabled` | Show the progress in the title of the terminal window | true |
| `ellithium.agentSkill.enabled` | Add the [skill for AI coding agents](/installation#ai-coding-agents) when it is missing | true |

## allure.properties

```properties
allure.generate.report=false
allure.open.afterExecution=false
allure.results.directory=Test-Output/Reports/Allure/allure-results
allure.report.directory=Test-Output/Reports/Allure/allure-report
allure.report.name={suite}-{timestamp}
```

| Property | Meaning | Default |
|----------|-------------|---------|
| `allure.generate.report` | Create the HTML report after the run | false |
| `allure.open.afterExecution` | Also open the report | false |
| `allure.results.directory` | Folder of the raw results | Test-Output/Reports/Allure/allure-results |
| `allure.report.directory` | Folder of the HTML report | Test-Output/Reports/Allure/allure-report |
| `allure.report.name` | File name of the report. You can use `{suite}`, `{date}` and `{timestamp}` | `{suite}-{timestamp}` |

## notifications.properties

E-mail and Slack messages after a run:

```properties
# false switches off both
notification.enabled=true
notification.email.enabled=true
notification.slack.enabled=false
```

See the [Notification Configuration](/notifications/configuration) for all settings.

## ai-config.properties

Self-healing and the language model:

```properties
# DISABLED, HEAL_AND_CONTINUE, HEAL_AND_NOTIFY or SUGGEST_ONLY
ai.healing.strategy=HEAL_AND_NOTIFY

# CI reports only, LOCAL corrects your page objects, PROPOSAL_ONLY writes a patch file
ai.execution.mode=CI

# true asks a language model when the local tiers decline
ai.tier3.enabled=false
ai.llm.provider=Gemini
ai.llm.model=gemini-3.1-flash-lite

# read from the environment variable, never write the key itself
ai.llm.apiKey=${LLM_API_KEY}
```

See [Self-Healing](/ai/self-healing) for all settings.

## Read and Change Settings from Code

`PropertyHelper` needs the path of the file:

```java
import Ellithium.Utilities.helpers.PropertyHelper;

String file = "src/main/resources/properties/config.properties";

String timeout = PropertyHelper.getDataFromProperties(file, "defaultElementWaitTimeout");
PropertyHelper.setDataToProperties(file, "retryCountOnFailure", "2");
```
