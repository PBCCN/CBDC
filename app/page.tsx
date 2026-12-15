"use client";

import { useState } from "react";

const navItems = [
  { label: "介绍", href: "#about" },
  { label: "创新", href: "#innovation" },
  { label: "参与", href: "#participate" },
  { label: "我的钱包", href: "#wallet" },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#" aria-label="CBDC 首页">
          <span className="brand-mark">CB</span>
          <span className="brand-name">CBDC</span>
        </a>

        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "关闭导航菜单" : "打开导航菜单"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="主导航">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </a>
          ))}
        </nav>

        <a className="language" href="#language">◎ 中文⌄</a>
      </header>

      <div className="announcement">
        <span className="announcement-icon" aria-hidden="true">◀</span>
        <p>CBDC 让数字货币更简单，开启您的区块链之旅！</p>
      </div>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">WELCOME TO CBDC</span>
          <h1>探索数字货币的<br /><em>无限可能</em></h1>
          <p>
            CBDC 致力于推动区块链技术的创新与应用，
            让每个人都能轻松参与数字经济的未来。
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#about">入门指南 →</a>
            <a className="button button-light" href="#wallet">选择钱包</a>
            <a className="button button-outline" href="#participate">立即加入 CBDC →</a>
          </div>
        </div>
        <div className="hero-art" role="img" aria-label="CBDC 金色 CB 数字货币与蓝色数字地球主视觉" />
        <div className="hero-caption">CBDC · DIGITAL CURRENCY</div>
      </section>

      <section className="about-section" id="about">
        <div className="about-copy">
          <span className="eyebrow">ABOUT CBDC</span>
          <h2>认识 CBDC</h2>
          <p>
            CBDC 是一个探索数字货币与区块链技术的开放平台。
            我们致力于推动技术创新，帮助更多人了解数字经济，
            共同探索数字世界的未来。
          </p>
          <a className="text-link" href="#innovation">了解更多 →</a>
        </div>
        <div className="network-art" aria-hidden="true">
          <div className="network-orbit orbit-one" />
          <div className="network-orbit orbit-two" />
          <div className="network-cube">CB</div>
        </div>
      </section>

      <section className="features" id="innovation">
        <article className="feature-card">
          <span className="feature-icon">✧</span>
          <h3>数字创新</h3>
          <p>探索区块链技术的创新应用，推动数字经济发展。</p>
          <a href="#participate">了解更多 →</a>
        </article>
        <article className="feature-card">
          <span className="feature-icon">◇</span>
          <h3>安全与信任</h3>
          <p>重视数据保护与安全技术，打造可信赖的数字体验。</p>
          <a href="#participate">了解更多 →</a>
        </article>
        <article className="feature-card">
          <span className="feature-icon">◎</span>
          <h3>开放生态</h3>
          <p>构建开放的数字生态，与全球用户共同成长。</p>
          <a href="#participate">了解更多 →</a>
        </article>
      </section>

      <section className="join-section" id="participate">
        <span className="eyebrow">BE PART OF CBDC</span>
        <h2>加入 CBDC，<br />一起探索数字经济的未来</h2>
        <p>了解区块链技术、数字资产与开放式数字生态。</p>
        <a className="button button-primary" href="#wallet">立即加入 CBDC →</a>
      </section>

      <footer className="site-footer" id="wallet">
        <a className="footer-brand" href="#"><span className="brand-mark">CB</span> CBDC</a>
        <div className="footer-links">
          <a href="#about">关于我们</a>
          <a href="#contact">联系我们</a>
          <a href="#privacy">隐私政策</a>
        </div>
        <p>© 2026 CBDC. All Rights Reserved.</p>
        <small>演示版本 · 当前为静态前端页面，尚未连接注册、登录、数据库或管理后台。</small>
      </footer>
    </main>
  );
}
