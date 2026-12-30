import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import styles from './index.module.css';

const features = [
  {
    icon: '🌐',
    title: 'Web & Mobile Testing',
    description: 'Automate testing for web apps, mobile apps, and responsive websites with a unified API and cross-platform Appium support.',
    link: '/web-testing',
  },
  {
    icon: '⚡',
    title: 'API Testing',
    description: 'Simplify API testing with built-in REST support, JSON validation, schema checks, and response verification.',
    link: '/api-testing',
  },
  {
    icon: '🗄️',
    title: 'Database Testing',
    description: 'Test SQL and NoSQL databases. SQLite is built in; MySQL, PostgreSQL, Oracle, MongoDB, Redis and others need one extra dependency.',
    link: '/database-testing',
  },
  {
    icon: '🔔',
    title: 'Notification System',
    description: 'Automated email and Slack notifications for test results with rich Allure reporting and failure alerts.',
    link: '/notifications',
  },
  {
    icon: '🛠️',
    title: 'Utility Libraries',
    description: 'Test data with limits and invalid values, helpers for JSON, Excel, CSV, text and PDF files, and assertions in the report.',
    link: '/utilities',
  },
  {
    icon: '📋',
    title: 'BDD & Reporting',
    description: 'Choose BDD with Cucumber or traditional TestNG — either way you get detailed Allure reports with screenshots and videos.',
    link: '/getting-started',
  },
  {
    icon: '🔄',
    title: 'CI/CD Integration',
    description: 'Seamless integration with Jenkins, GitHub Actions, GitLab CI, and any modern pipeline with built-in CI healing mode.',
    link: '/notifications/ci-cd-integration',
  },
];

const aiFeatures = [
  {
    icon: '🩺',
    badge: 'Self-Healing',
    title: '3-Tier Self-Healing Locators',
    description: 'When a locator breaks, the engine cascades through three tiers automatically: historical baselines (Tier 1), embedded local AI semantic matching (Tier 2), and an optional language model (Tier 3). Each tier can decline, and every repair is listed in a report.',
    link: '/ai/self-healing',
    linkLabel: 'Explore Self-Healing →',
  },
  {
    icon: '🎬',
    badge: 'Codegen Recorder',
    title: 'AI Codegen Recorder',
    description: 'Record clicks and typing in a live browser. Every element gets ranked, uniqueness-verified locator candidates shown in an in-browser overlay. Override picks, add assertions, then click Stop — complete Page Objects generated instantly.',
    link: '/ai/codegen-recorder',
    linkLabel: 'Explore Codegen →',
  },
  {
    icon: '🧠',
    badge: 'AI Engine',
    title: 'Natural Language → Test Code',
    description: 'Feed plain-English test descriptions and the AI Engine generates complete TestNG classes, reusable Page Objects, and BDD feature files by scraping the live DOM for real locators. Supports OpenAI, Gemini, Claude, and custom providers.',
    link: '/ai/ai-engine',
    linkLabel: 'Explore AI Engine →',
  },
];

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={styles.heroBanner}>
      <div className="container">
        <Link className={styles.heroVersion} to="/intro#whats-new-in-340">v3.4.0 · What's new</Link>
        <h1 className={styles.heroTitle}>{siteConfig.title}</h1>
        <p className={styles.heroSubtitle}>{siteConfig.tagline}</p>
        <p className={styles.heroDescription}>
          A unified Java 25 test automation framework for Web, Mobile, API, and Database testing —
          featuring WebDriver BiDi network actions, transparent shadow DOM, declarative fixtures, zero-reflection SPI plugins,
          and a 3-tier AI self-healing engine.
        </p>
        <div className={styles.buttons}>
          <Link
            className={clsx('button', styles.button, styles.primaryButton)}
            to="/getting-started">
            Get Started
          </Link>
          <Link
            className={clsx('button', styles.button, styles.aiHeroButton)}
            to="/ai">
            ✨ Explore AI Features
          </Link>
        </div>
      </div>
    </header>
  );
}

function Feature({icon, title, description, link}) {
  return (
    <Link to={link} className={styles.featureCardLink}>
      <div className={styles.featureCard}>
        <span className={styles.featureIcon}>{icon}</span>
        <h3 className={styles.featureTitle}>{title}</h3>
        <p className={styles.featureDescription}>{description}</p>
      </div>
    </Link>
  );
}

function AIFeatureCard({icon, badge, title, description, link, linkLabel}) {
  return (
    <div className={styles.aiCard}>
      <div className={styles.aiBadge}>{badge}</div>
      <span className={styles.aiCardIcon}>{icon}</span>
      <h3 className={styles.aiCardTitle}>{title}</h3>
      <p className={styles.aiCardDescription}>{description}</p>
      <Link to={link} className={styles.aiCardLink}>{linkLabel}</Link>
    </div>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={`${siteConfig.title} — ${siteConfig.tagline}`}
      description="A unified Java test automation framework for Web, Mobile, API, and Database testing with AI-powered self-healing, codegen recording, and natural language test generation.">
      <HomepageHeader />
      <main>

        {/* ── AI MODULE HIGHLIGHT ─────────────────────────────────────────── */}
        <div className={styles.aiSection}>
          <div className="container">
            <div className={styles.aiSectionHeader}>
              <span className={styles.aiSectionBadge}>v3.4.0 RELEASE</span>
              <h2 className={styles.aiSectionTitle}>✨ AI-Powered Testing Module</h2>
              <p className={styles.aiSectionSubtitle}>
                Ellithium 3.4.0 repairs broken locators, records tests in the browser and writes tests from plain text.
                It finds elements inside iframes, declines when no element fits, and brings a skill for AI coding agents.
                The first two healing steps run on your machine. Everything is set in one file,{' '}
                <code>ai-config.properties</code>.
              </p>
            </div>

            <div className={styles.aiCards}>
              {aiFeatures.map((props, idx) => (
                <AIFeatureCard key={idx} {...props} />
              ))}
            </div>

            <div className={styles.aiSectionFooter}>
              <Link
                className={clsx('button', styles.button, styles.aiButton)}
                to="/ai">
                AI Module Overview
              </Link>
              <Link
                className={clsx('button', styles.button, styles.aiConfigButton)}
                to="/utilities/property-files">
                AI Configuration Reference
              </Link>
            </div>
          </div>
        </div>

        {/* ── KEY FEATURES ────────────────────────────────────────────────── */}
        <h2 className={styles.sectionTitle}>Key Features</h2>
        <section className={styles.features}>
          {features.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </section>

        {/* ── CTA ─────────────────────────────────────────────────────────── */}
        <div className={clsx('container', styles.ctaSection)}>
          <h2 className={styles.sectionTitle}>Ready to Start Testing?</h2>
          <div className={styles.buttons}>
            <Link
              className={clsx('button', styles.button, styles.primaryButton)}
              to="/installation">
              Installation Guide
            </Link>
            <Link
              className={clsx('button', styles.button, styles.secondaryButton)}
              to="https://github.com/Abdelrhman-Ellithy/Ellithium">
              GitHub Repository
            </Link>
          </div>

          <div className={styles.recognitionContainer}>
            <div className={styles.seleniumEcosystem}>
              <a href="https://www.selenium.dev/ecosystem/#frameworks" target="_blank" rel="noopener noreferrer">
                Officially recognized in the Selenium Ecosystem
              </a>
            </div>
          </div>
        </div>

      </main>
      <img
        referrerPolicy="no-referrer-when-downgrade"
        src="https://static.scarf.sh/a.png?x-pxid=98201aa5-90b3-490c-8655-c6d45282eec7"
        alt=""
        style={{position:'absolute',width:'1px',height:'1px',opacity:0,pointerEvents:'none'}}
      />
    </Layout>
  );
}
