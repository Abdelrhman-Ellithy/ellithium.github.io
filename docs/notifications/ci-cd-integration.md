---
id: ci-cd-integration
title: CI/CD Integration
sidebar_label: CI/CD Integration
description: Integrate notifications with GitHub Actions, Jenkins, and other CI/CD tools
---

# CI/CD Integration

The Ellithium notification system integrates seamlessly with popular CI/CD tools, providing real-time feedback on test execution results in your automated pipelines.

## Overview

Notifications work in a pipeline the same way as on your computer. The pipeline only has to:

1. use Java 25,
2. give the e-mail data to the tests as environment variables.

## GitHub Actions Integration

### Basic Setup

Create a `.github/workflows/test.yml` file:

```yaml
name: Test with Notifications
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v7
        
      - name: Set up JDK
        uses: actions/setup-java@v6
        with:
          java-version: '25'
          distribution: 'temurin'
          
      - name: Run tests
        env:
          EMAIL_USERNAME: ${{ secrets.EMAIL_USERNAME }}
          EMAIL_PASSWORD: ${{ secrets.EMAIL_PASSWORD }}
          EMAIL_TO_NOTIFY: ${{ secrets.EMAIL_TO_NOTIFY }}
        run: mvn test
        
      - name: Upload test results
        uses: actions/upload-artifact@v7
        if: always()
        with:
          name: test-results
          path: target/surefire-reports/
```

### Repository Secrets

Add these secrets in your GitHub repository:

1. Go to **Settings** → **Secrets and variables** → **Actions**
2. Add the following secrets:

| Secret Name | Description | Example |
|-------------|-------------|---------|
| `EMAIL_USERNAME` | Your email address | `your_email@gmail.com` |
| `EMAIL_PASSWORD` | Your email password or app password | `abcd efgh ijkl mnop` |
| `EMAIL_TO_NOTIFY` | Recipient email address | `team@company.com` |

### Advanced GitHub Actions

#### Matrix Testing with Notifications

```yaml
name: Matrix Test with Notifications
on: [push, pull_request]

jobs:
  test:
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest]
    
    runs-on: ${{ matrix.os }}
    
    steps:
      - name: Checkout code
        uses: actions/checkout@v7
        
      - name: Set up JDK
        uses: actions/setup-java@v6
        with:
          java-version: '25'
          distribution: 'temurin'
          
      - name: Run tests
        env:
          EMAIL_USERNAME: ${{ secrets.EMAIL_USERNAME }}
          EMAIL_PASSWORD: ${{ secrets.EMAIL_PASSWORD }}
          EMAIL_TO_NOTIFY: ${{ secrets.EMAIL_TO_NOTIFY }}
        run: mvn test
```

#### Messages Only for Failed Runs

You do not need a condition in the pipeline. Set it in `notifications.properties`:

```properties
notification.send.on.completion=false
notification.send.on.failure=true
```

## Jenkins Integration

### Pipeline Setup

Create a `Jenkinsfile` in your project root:

```groovy
pipeline {
    agent any
    
    environment {
        EMAIL_USERNAME = credentials('email-username')
        EMAIL_PASSWORD = credentials('email-password')
        EMAIL_TO_NOTIFY = credentials('email-to-notify')
    }
    
    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }
        
        stage('Setup') {
            steps {
                sh 'java -version'
                sh 'mvn -version'
            }
        }
        
        stage('Test') {
            steps {
                sh 'mvn clean test'
            }
            post {
                always {
                    junit 'target/surefire-reports/*.xml'
                }
            }
        }
    }
    
    post {
        always {
            // Clean up workspace
            cleanWs()
        }
    }
}
```

### Jenkins Credentials

1. Go to **Manage Jenkins** → **Manage Credentials**
2. Click **System** → **Global credentials** → **Add Credentials**
3. Add the following credentials:

| Type | ID | Description |
|------|----|-------------|
| Secret text | `email-username` | Your email address |
| Secret text | `email-password` | Your email password or app password |
| Secret text | `email-to-notify` | Recipient email address |

### Freestyle Job Setup

1. **Build Environment**: check "Use secret text(s) or file(s)" and bind the three credentials to the variables `EMAIL_USERNAME`, `EMAIL_PASSWORD` and `EMAIL_TO_NOTIFY`
2. **Build Steps**: add "Execute shell" with `mvn test`

## GitLab CI Integration

### `.gitlab-ci.yml` Configuration

```yaml
stages:
  - test

variables:
  MAVEN_OPTS: "-Dmaven.repo.local=$CI_PROJECT_DIR/.m2/repository"

test:
  stage: test
  image: maven:3-eclipse-temurin-25
  script:
    - mvn clean test
  artifacts:
    reports:
      junit: target/surefire-reports/TEST-*.xml
    paths:
      - target/surefire-reports/
    expire_in: 1 week
```

### GitLab Variables

GitLab gives these variables to the job by itself.

1. Go to **Settings** → **CI/CD** → **Variables**
2. Add the following variables:

| Variable | Value | Protected | Masked |
|----------|-------|-----------|---------|
| `EMAIL_USERNAME` | `your_email@gmail.com` | ✅ | ❌ |
| `EMAIL_PASSWORD` | `your_app_password` | ✅ | ✅ |
| `EMAIL_TO_NOTIFY` | `team@company.com` | ✅ | ❌ |

## Azure DevOps Integration

### `azure-pipelines.yml` Configuration

```yaml
trigger:
  - main
  - develop

pool:
  vmImage: 'ubuntu-latest'

variables:
  MAVEN_CACHE_FOLDER: $(Pipeline.Workspace)/.m2/repository
  MAVEN_OPTS: '-Dmaven.repo.local=$(MAVEN_CACHE_FOLDER)'

stages:
- stage: Test
  displayName: 'Test and Notify'
  jobs:
  - job: Test
    displayName: 'Run Tests'
    steps:
    - task: Cache@2
      inputs:
        key: 'maven | "$(Agent.OS)" | **/pom.xml'
        restoreKeys: |
          maven | "$(Agent.OS)"
        path: $(MAVEN_CACHE_FOLDER)
      displayName: 'Cache Maven packages'
      
    - task: JavaToolInstaller@0
      inputs:
        versionSpec: '25'
        jdkArchitectureOption: 'x64'
        jdkSourceOption: 'PreInstalled'
      displayName: 'Use Java 25'
      
    - script: mvn clean test
      env:
        EMAIL_USERNAME: $(EMAIL_USERNAME)
        EMAIL_PASSWORD: $(EMAIL_PASSWORD)
        EMAIL_TO_NOTIFY: $(EMAIL_TO_NOTIFY)
      displayName: 'Run Tests with Notifications'
      
    - task: PublishTestResults@2
      inputs:
        testResultsFormat: 'JUnit'
        testResultsFiles: '**/TEST-*.xml'
        testRunTitle: 'Ellithium Test Results'
      condition: always()
      displayName: 'Publish Test Results'
```

### Azure DevOps Variables

1. Go to **Pipelines** → **Edit** → **Variables**
2. Add the following variables:

| Variable | Value | Secret |
|----------|-------|---------|
| `EMAIL_USERNAME` | `your_email@gmail.com` | ❌ |
| `EMAIL_PASSWORD` | `your_app_password` | ✅ |
| `EMAIL_TO_NOTIFY` | `team@company.com` | ❌ |

## CircleCI Integration

### `.circleci/config.yml` Configuration

```yaml
version: 2.1

jobs:
  test:
    docker:
      - image: maven:3-eclipse-temurin-25
    steps:
      - checkout
      - run:
          name: Run tests
          command: mvn clean test
      - store_test_results:
          path: target/surefire-reports
      - store_artifacts:
          path: target/surefire-reports
          destination: test-results

workflows:
  version: 2
  test:
    jobs:
      - test
```

### CircleCI Environment Variables

CircleCI gives these variables to the job by itself.

1. Go to **Project Settings** → **Environment Variables**
2. Add the following variables:

| Variable | Value |
|----------|-------|
| `EMAIL_USERNAME` | `your_email@gmail.com` |
| `EMAIL_PASSWORD` | `your_app_password` |
| `EMAIL_TO_NOTIFY` | `team@company.com` |

## Settings for the Pipeline

There is one settings file, `src/main/resources/properties/notifications.properties`. A value can come from an environment variable, so the pipeline and your computer can use different values:

```properties
notification.enabled=${NOTIFY}
notification.email.to=${EMAIL_TO_NOTIFY}
```

With this example, set `NOTIFY` to `true` in the pipeline and to `false` on your computer.

A browser needs no screen in a pipeline if it runs headless:

```java
WebDriver driver = DriverFactory.getNewDriver(
    new LocalDriverConfig(LocalDriverType.Chrome).setHeadlessMode(HeadlessMode.True));
```

The container images above have no browser. For web tests, add a browser to the image, or use a machine that has one, such as the GitHub runners.

## Best Practices

### Security

1. **Use Secrets**: Store credentials in CI/CD secrets, not in code
2. **App Passwords**: Use app passwords for Gmail instead of main passwords
3. **Environment Variables**: Pass credentials through environment variables
4. **Access Control**: Limit who can access notification credentials

## Troubleshooting

| Problem | What to check |
|---|---|
| No message, and the log says a value contains a placeholder | The environment variable is not set in the step that runs the tests |
| "Authentication failed" | For Gmail, use an app password, not the normal password |
| "Connection refused" or a timeout | The pipeline must be allowed to connect to your mail server, usually on port 587 |
| No message, and no error | Check `notification.enabled` and the [conditions](./configuration.md#trigger-configuration) |

Pull requests from forks get no secrets in GitHub Actions, so these runs send no message.
