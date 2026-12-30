---
id: configuration
title: Configuration Guide
sidebar_label: Configuration
description: Complete configuration options for the notification system
---

# Notification Configuration

The notification system is configured through the `notifications.properties` file. This guide covers all available configuration options and their usage.

## Configuration File Location

```
src/main/resources/properties/notifications.properties
```

Ellithium creates this file on the first run. Do not delete a key from it.

## Basic Configuration

### Enable/Disable Notifications

```properties
# Master switch for notifications
notification.enabled=true

# Individual service switches
notification.email.enabled=true
notification.slack.enabled=false
```

## Email Configuration

### SMTP Settings

```properties
# SMTP server configuration
notification.email.smtp.host=smtp.gmail.com
notification.email.smtp.port=587
notification.email.smtp.username=${EMAIL_USERNAME}
notification.email.smtp.password=${EMAIL_PASSWORD}

# Sender and recipient configuration
notification.email.from=${EMAIL_USERNAME}
notification.email.to=${EMAIL_TO_NOTIFY}
notification.email.cc=
notification.email.subject.prefix=[Ellithium Test Results]
```

`to` and `cc` accept several addresses, separated by commas.

### Email Provider Examples

#### Gmail
```properties
notification.email.smtp.host=smtp.gmail.com
notification.email.smtp.port=587
notification.email.smtp.username=${EMAIL_USERNAME}
notification.email.smtp.password=${EMAIL_PASSWORD}
```

**Important**: For Gmail, you need to:
1. Enable 2-Step Verification in your Google Account
2. Generate an App Password for "Mail" → "Other"
3. Put the 16-character app password into the environment variable `EMAIL_PASSWORD`, not your regular password

#### Outlook/Office 365
```properties
notification.email.smtp.host=smtp-mail.outlook.com
notification.email.smtp.port=587
notification.email.smtp.username=${EMAIL_USERNAME}
notification.email.smtp.password=${EMAIL_PASSWORD}
```

#### Custom SMTP Server
```properties
notification.email.smtp.host=mail.yourcompany.com
notification.email.smtp.port=587
notification.email.smtp.username=${EMAIL_USERNAME}
notification.email.smtp.password=${EMAIL_PASSWORD}
```

## Slack Configuration

### Webhook Settings

```properties
# Slack webhook configuration
notification.slack.webhook.url=
notification.slack.channel=#test-notifications
notification.slack.username=Ellithium Bot
```

### Slack Channel Examples

```properties
# Public channel
notification.slack.channel=#test-notifications

# Private channel
notification.slack.channel=#private-test-results

# Direct message (user ID)
notification.slack.channel=@username
```

## Trigger Configuration

### When to Send Notifications

```properties
# Send a message when more than this percentage of the tests failed
notification.failure.threshold=20

# Send a message when at least one test failed
notification.send.on.failure=false

# Send a message after every run
notification.send.on.completion=true
```

These are the default values. One true condition is enough. To get a message only for bad runs, set `notification.send.on.completion=false`.

### Failure Threshold Examples

```properties
# Send notification if more than 10% of tests fail
notification.failure.threshold=10

# Send notification if more than 50% of tests fail
notification.failure.threshold=50

# Send notification for any failure
notification.failure.threshold=0
```

## Environment Variables

### Required Variables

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

### Optional Variables

```bash
# Slack webhook URL (if using Slack notifications)
export SLACK_WEBHOOK_URL="https://hooks.slack.com/services/YOUR/WEBHOOK/URL"
```

`${NAME}` in the file is replaced by the environment variable `NAME`. If there is none, a system property with this name is used, for example `-DNAME=value`.

## Configuration Examples

### Minimal Email Configuration

```properties
notification.enabled=true
notification.email.enabled=true
notification.email.smtp.host=smtp.gmail.com
notification.email.smtp.port=587
notification.email.smtp.username=${EMAIL_USERNAME}
notification.email.smtp.password=${EMAIL_PASSWORD}
notification.email.from=${EMAIL_USERNAME}
notification.email.to=${EMAIL_TO_NOTIFY}
```

### Full Configuration with Slack

```properties
# Enable notifications
notification.enabled=true

# Email configuration
notification.email.enabled=true
notification.email.smtp.host=smtp.gmail.com
notification.email.smtp.port=587
notification.email.smtp.username=${EMAIL_USERNAME}
notification.email.smtp.password=${EMAIL_PASSWORD}
notification.email.from=${EMAIL_USERNAME}
notification.email.to=${EMAIL_TO_NOTIFY}
notification.email.subject.prefix=[Ellithium Test Results]

# Slack configuration
notification.slack.enabled=true
notification.slack.webhook.url=${SLACK_WEBHOOK_URL}
notification.slack.channel=#test-notifications
notification.slack.username=Ellithium Bot

# Trigger configuration
notification.failure.threshold=20
notification.send.on.failure=true
notification.send.on.completion=true
```

### CI/CD Configuration

```properties
# Enable notifications
notification.enabled=true

# Email configuration (using CI/CD environment variables)
notification.email.enabled=true
notification.email.smtp.host=smtp.gmail.com
notification.email.smtp.port=587
notification.email.smtp.username=${EMAIL_USERNAME}
notification.email.smtp.password=${EMAIL_PASSWORD}
notification.email.from=${EMAIL_USERNAME}
notification.email.to=${EMAIL_TO_NOTIFY}

# Trigger configuration for CI/CD
notification.failure.threshold=0
notification.send.on.failure=true
notification.send.on.completion=true
```

## If Something Is Missing

- An incomplete e-mail or Slack configuration skips this message. The log names the missing value.
- A message that cannot be sent is written to the log. The result of your tests does not change.

## Best Practices

1. **Use Environment Variables**: Never hardcode credentials in configuration files
2. **Test Configuration**: Verify your setup with a simple test before running full test suites
3. **Monitor Logs**: Check logs for notification system status and errors
4. **Secure Credentials**: Use app passwords for Gmail and secure webhook URLs for Slack
5. **Failure Thresholds**: Set appropriate failure thresholds based on your team's needs
