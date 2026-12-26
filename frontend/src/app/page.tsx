import Image from "next/image";

const stories = [
  {
    number: "01",
    title: "Uttarayan",
    description: "Get ready for a day of kites, family, and a little friendly competition.",
    label: "Kite festival",
    art: "story-art--kite",
    image: "/kite.png",
  },
  {
    number: "02",
    title: "Family dinner",
    description: "Find the words to ask, share, and join in around the dinner table.",
    label: "At home",
    art: "story-art--dinner",
    image: "/dish.png",
  },
  {
    number: "03",
    title: "Visiting Dadi",
    description: "Practice the little conversations that help family feel closer.",
    label: "With family",
    art: "story-art--visit",
    image: "/gate.png",
  },
];

const steps = [
  {
    number: "01",
    title: "Listen to a story",
    description: "Meet a familiar moment from family life and hear the language spoken naturally.",
  },
  {
    number: "02",
    title: "Learn in context",
    description: "Pick up useful phrases with clear meanings, audio, and gentle guidance.",
  },
  {
    number: "03",
    title: "Speak it yourself",
    description: "Try a short speaking challenge, get kind feedback, and keep moving forward.",
  },
];

export default function Home() {
  return (
    <main className="site-frame">
      <header className="site-header">
        <a className="wordmark" href="#" aria-label="Apni Boli home">
          <span className="wordmark-mark" aria-hidden="true">✳</span>
          <span>apni boli</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#approach">Our approach</a>
          <a href="#levels">50 Levels</a>
          <a href="#stories">Daily stories</a>
          <a href="#faq">FAQs</a>
        </nav>
        <a className="header-cta" href="/onboarding">Start with Gujarati <span aria-hidden="true">↗</span></a>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow eyebrow-light">A cozy corner of home · Gujarati</p>
          <h1 id="hero-title">THE LANGUAGE<br />OF HOME, <span>REIMAGINED.</span></h1>
          <p className="hero-description">
            From your first <em>Namaste</em> to 50 playful speaking levels and daily stories
            with Dadi — a warm, homely space to speak Gujarati out loud.
          </p>
          <div className="hero-actions">
            <a className="button button-light" href="/onboarding">Explore the first journey <span aria-hidden="true">→</span></a>
            <a className="text-link text-link-light" href="#approach">See how it works</a>
          </div>
          <p className="hero-note">Gujarati is our first learning journey.</p>
        </div>

        <div className="hero-art" aria-label="Dadi, your AI guide for the Gujarati learning journey">
          <div className="sun-orbit" aria-hidden="true" />
          <Image
            className="dadi-avatar"
            src="/ai%20dadi.png"
            alt="Dadi, your friendly Gujarati learning guide"
            width={1536}
            height={1536}
            priority
          />
          <Image
            className="roller-decoration"
            src="/roller.png"
            alt=""
            width={1024}
            height={1024}
            aria-hidden="true"
          />
          <div className="art-label art-label-top"><span className="label-dot" /> A story from Gujarat</div>
          <div className="story-preview">
            <Image
              className="preview-story-art"
              src="/kite.png"
              alt=""
              width={1024}
              height={1024}
              aria-hidden="true"
            />
            <div>
              <span className="preview-kicker">STORY 01 · UTTARAYAN</span>
              <strong>Let’s fly a kite</strong>
              <span className="preview-caption">Listen · Learn · Speak</span>
            </div>
            <span className="play-button" aria-hidden="true">▶</span>
          </div>
          <div className="art-sticker">A little closer<br />to your roots <span aria-hidden="true">✳</span></div>
        </div>
      </section>

      <section className="intro-section" id="approach">
        <p className="eyebrow">More than words</p>
        <h2>A language carries<br />a whole world with it.</h2>
        <p className="section-lede">
          The jokes, stories, recipes, and conversations that connect generations deserve
          to keep being spoken. We make the first steps feel natural, meaningful, and fun.
        </p>
        <div className="value-grid">
          <article className="value-card">
            <div className="value-icon value-icon--pink" aria-hidden="true">♡</div>
            <h3>Rooted in real life</h3>
            <p>Everyday family moments make useful words easier to understand and remember.</p>
          </article>
          <article className="value-card">
            <div className="value-icon value-icon--yellow" aria-hidden="true">♫</div>
            <h3>Made to be spoken</h3>
            <p>Listen, practice out loud, and build confidence one small conversation at a time.</p>
          </article>
          <article className="value-card">
            <div className="value-icon value-icon--blue" aria-hidden="true">✳</div>
            <h3>Kind to every learner</h3>
            <p>Short lessons, gentle retries, and encouragement without pressure or judgment.</p>
          </article>
        </div>
      </section>

      <section className="journey-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">A simple learning loop</p>
            <h2>Listen. Learn.<br />Speak. Connect.</h2>
          </div>
          <p className="section-side-note">
            No long grammar lessons. Just a welcoming guide, familiar stories, and small
            chances to use the language for yourself.
          </p>
        </div>
        <div className="steps-grid">
          {steps.map((step) => (
            <article className="step-card" key={step.number}>
              <span className="step-number">{step.number}</span>
              <div className="step-symbol" aria-hidden="true">
                {step.number === "01" ? "◖" : step.number === "02" ? "✦" : "◉"}
              </div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="modes-section" id="levels">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Two gentle ways to learn</p>
            <h2>Play through 50 levels.<br />Visit Dadi every day.</h2>
          </div>
          <p className="section-side-note">
            Practice one real Gujarati sentence at a time to unlock new levels, or curl up
            with a cultural story from Gujarat whenever you like.
          </p>
        </div>
        <div className="modes-grid">
          <article className="mode-card mode-card--levels">
            <span className="story-label">Mode 01 · Step-by-step</span>
            <h3>50-Level Speaking Path</h3>
            <p>
              Start with an easy greeting on Level 1, speak it out loud, and unlock your way
              all the way to Level 50 — just like your favorite level map.
            </p>
            <div className="mini-level-trail" aria-hidden="true">
              <span className="mini-node mini-node--done">1 ★</span>
              <span className="mini-line" />
              <span className="mini-node mini-node--done">2 ★</span>
              <span className="mini-line" />
              <span className="mini-node mini-node--current">3 ▶</span>
              <span className="mini-line" />
              <span className="mini-node mini-node--locked">4</span>
              <span className="mini-dots">···</span>
              <span className="mini-node mini-node--locked">50</span>
            </div>
            <a className="button app-primary-button" href="/onboarding">
              Try Level 1 <span aria-hidden="true">→</span>
            </a>
          </article>

          <article className="mode-card mode-card--stories">
            <span className="story-label">Mode 02 · Rooted in Gujarat</span>
            <h3>Daily Dadi Stories</h3>
            <p>
              Explore rooftops during Uttarayan, family dinners, and warm visits with Dadi —
              everyday cultural moments you can listen to and speak along with anytime.
            </p>
            <div className="mini-story-pills" aria-hidden="true">
              <span>🪁 Uttarayan</span>
              <span>🍽️ Family Dinner</span>
              <span>🏡 Visiting Dadi</span>
            </div>
            <a className="button learn-secondary" href="/onboarding">
              Meet Dadi <span aria-hidden="true">→</span>
            </a>
          </article>
        </div>
      </section>

      <section className="faq-section" id="faq">
        <div>
          <p className="eyebrow">A few things to know</p>
          <h2>Questions, answered<br />with care.</h2>
          <p className="section-lede faq-lede">A thoughtful first step toward bringing a family language back into everyday life.</p>
        </div>
        <div className="faq-list">
          <details>
            <summary>Which languages can I learn right now?</summary>
            <p>Gujarati is the first learning journey. We’ll add other heritage languages only when their lessons and learning experience are ready.</p>
          </details>
          <details>
            <summary>Do I need to already know Gujarati?</summary>
            <p>No. Lessons are designed for beginners as well as learners who understand some Gujarati but want to feel more confident speaking.</p>
          </details>
          <details>
            <summary>How do the speaking activities work?</summary>
            <p>Listen to a short prompt, try saying a response, and get encouraging feedback with a chance to replay and try again.</p>
          </details>
        </div>
      </section>

      <footer className="site-footer">
        <a className="wordmark wordmark-footer" href="#" aria-label="Apni Boli home">
          <span className="wordmark-mark" aria-hidden="true">✳</span>
          <span>apni boli</span>
        </a>
        <p>Keep the language of home close.</p>
        <span className="footer-note">Gujarati is our first journey.</span>
      </footer>
    </main>
  );
}
