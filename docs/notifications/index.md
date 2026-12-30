---
id: notifications
title: Notification System
sidebar_label: Overview
description: Automated notification system for test execution results
---

# Notification System

The Ellithium framework includes a **notification system** that sends test execution results via email and Slack, providing feedback to your team.

## Overview

At the end of a run, Ellithium sends one message if at least one of these is true:
- `notification.send.on.completion` is `true` (the default)
- `notification.send.on.failure` is `true` and at least one test failed
- the failure rate is higher than `notification.failure.threshold`

## Key Features

### 📧 Email Notifications
- **SMTP Integration**: Supports email providers through SMTP
- **HTML Reports**: Professional email templates with test summaries
- **Configurable Triggers**: Send notifications on test failures, completion, or when failure rate exceeds thresholds
- **Environment Variable Support**: Secure credential management using environment variables

### 💬 Slack Notifications
- **Webhook Integration**: Setup with Slack webhook URLs
- **Message Formatting**: Structured messages with test statistics
- **Channel Targeting**: Send notifications to specific Slack channels
- **Custom Username**: Configurable bot username for notifications

### 🚀 Performance Features
- **Lazy Loading**: Starts only when notifications are enabled
- **Error Handling**: A message that cannot be sent is written to the log and does not change the result of your tests

## Quick Start

### 1. Enable Notifications
Open `src/main/resources/properties/notifications.properties`. Ellithium creates this file on the first run:

```properties
# Enable notifications globally
notification.enabled=true

# Enable/disable email notifications
notification.email.enabled=true

# Enable/disable Slack notifications
notification.slack.enabled=false

# SMTP Configuration
notification.email.smtp.host=smtp.gmail.com
notification.email.smtp.port=587
notification.email.smtp.username=${EMAIL_USERNAME}
notification.email.smtp.password=${EMAIL_PASSWORD}
notification.email.from=${EMAIL_USERNAME}
notification.email.to=${EMAIL_TO_NOTIFY}
notification.email.cc=
notification.email.subject.prefix=[Ellithium Test Results]

# Slack Configuration
notification.slack.webhook.url=
notification.slack.channel=#test-notifications
notification.slack.username=Ellithium Bot

# Trigger Configuration
notification.failure.threshold=20
notification.send.on.failure=false
notification.send.on.completion=true
```

### 2. Set Environment Variables
```bash
# Windows (PowerShell)
$env:EMAIL_USERNAME="your_email@gmail.com"
$env:EMAIL_PASSWORD="your_app_password"
$env:EMAIL_TO_NOTIFY="recipient@example.com"

# Linux / macOS
export EMAIL_USERNAME="your_email@gmail.com"
export EMAIL_PASSWORD="your_app_password"
export EMAIL_TO_NOTIFY="recipient@example.com"
```

### 3. Gmail Setup
For Gmail, you need to:
1. Go to your Google Account settings → Security at https://myaccount.google.com/security
2. Make sure 2-Step Verification is turned on
3. After enabling 2FA, you'll get an App Passwords section
4. Create a new App Password for "Mail" → "Other" (name it Ellithium Notification)
5. Put this 16-character app password into the environment variable `EMAIL_PASSWORD`, not into the file

### 4. Run Your Tests
No code changes required! Notifications will be sent automatically based on your configuration.

## What You'll Get

### Email Notifications
- Professional HTML email templates with test execution summary
- Test result statistics with pass/fail counts
- The name and the error message of every failed test
- Execution duration and timestamp

### Slack Notifications
- Structured message format with test statistics
- The name and the error message of every failed test
- Configurable channel targeting

## Next Steps

- [Configuration Guide](./configuration.md) - Detailed configuration options
- [Email Setup](./email-setup.md) - Email provider setup instructions
- [CI/CD Integration](./ci-cd-integration.md) - GitHub Actions and Jenkins setup

## Support

Notifications work for TestNG and Cucumber tests, without a change in your code.
