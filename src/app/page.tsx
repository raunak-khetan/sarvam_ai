import Image from "next/image";

const features = [
  {
    number: "01",
    title: "Stories kids can step into",
    description: "Fly a kite, visit family, and join everyday moments where new words have a reason to be remembered.",
    image: "/kite.png",
    imageAlt: "A kite ready for a story in the sky",
    label: "Imagine · Explore · Play",
    color: "story",
  },
  {
    number: "02",
    title: "A guide who cheers you on",
    description: "Listen, try a phrase out loud, and get kind hints from a familiar, encouraging guide.",
    image: "/ai dadi.png",
    imageAlt: "Dadi, a warm learning guide",
    label: "Listen · Speak · Grow",
    color: "guide",
  },
  {
    number: "03",
    title: "Little wins that add up",
    description: "Short speaking levels and gentle challenges help confidence grow one small step at a time.",
    image: "/roller.png",
    imageAlt: "Colorful rangoli decoration",
    label: "Practice · Celebrate · Repeat",
    color: "play",
  },
  {
    number: "04",
    title: "Words for real family life",
    description: "Learn phrases to share at the table, with grandparents, and in the moments that make a family yours.",
    image: "/dish.png",
    imageAlt: "A family meal",
    label: "Learn it · Bring it home",
    color: "family",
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
          <a href="#features">Ways to learn</a>
          <a href="#faq">FAQs</a>
        </nav>
        <a className="header-cta" href="/onboarding">Choose your language <span aria-hidden="true">↗</span></a>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow eyebrow-light">Your roots · Your language · Your story</p>
          <h1 id="hero-title">FIND YOUR WAY<br />BACK <span>TO HOME.</span></h1>
          <p className="hero-description">
            Bring your family’s language closer through familiar stories, useful phrases,
            and small conversations you can feel good about speaking.
          </p>
          <div className="hero-actions">
            <a className="button button-light" href="/onboarding">Choose a language <span aria-hidden="true">→</span></a>
            <a className="text-link text-link-light" href="#approach">See how it works</a>
          </div>
          <p className="hero-note">Gujarati is the first language you can learn here.</p>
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

      <section className="vision-section" id="approach">
        <div className="vision-copy">
          <p className="eyebrow">Our vision · A home for every heritage</p>
          <h2>Help every child feel closer to the people who came before.</h2>
          <p>
            A family language holds little jokes, recipes, lullabies, celebrations, and the
            sound of someone calling you home. Apni Boli helps the next generation find a
            way into that world, one warm conversation at a time.
          </p>
          <p>
            We’re building a welcoming place where children can explore their roots with
            curiosity, creativity, and pride, while families keep the words they love in
            everyday life.
          </p>
          <a className="vision-link" href="/onboarding">Find your first language <span aria-hidden="true">→</span></a>
        </div>
        <div className="vision-collage" aria-label="Stories and family moments that bring a language to life">
          <div className="vision-photo vision-photo--dadi">
            <Image src="/ai%20dadi.png" alt="A warm grandmother guide for learning" width={1536} height={1536} />
            <span>Stories shared across generations</span>
          </div>
          <div className="vision-photo vision-photo--kite">
            <Image src="/kite.png" alt="A colorful kite for a story about family traditions" width={1024} height={1024} />
          </div>
          <div className="vision-note"><span aria-hidden="true">✳</span> Keep your roots close</div>
          <div className="vision-orbit" aria-hidden="true">♡</div>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Made for curious kids</p>
            <h2>Make your language<br />part of the fun.</h2>
          </div>
          <p className="section-side-note">
            Stories, playful practice, and real phrases help children build a connection
            that feels joyful, personal, and theirs.
          </p>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <article className={`feature-card feature-card--${feature.color}`} key={feature.number}>
              <span className="feature-number">{feature.number}</span>
              <div className="feature-art">
                <Image src={feature.image} alt={feature.imageAlt} width={1536} height={1536} />
                <span className="feature-sparkle" aria-hidden="true">✳</span>
              </div>
              <div className="feature-copy">
                <span className="feature-label">{feature.label}</span>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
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
            <summary>How do I choose a language to learn?</summary>
            <p>Choose the one you’d most like to speak with family and community. The language picker shows which learning journeys are ready, and more will be added over time.</p>
          </details>
          <details>
            <summary>Do I need to already know the language?</summary>
            <p>No. Learners can start with the basics or build confidence speaking a language they already understand a little.</p>
          </details>
          <details>
            <summary>What makes learning feel fun for kids?</summary>
            <p>Children explore familiar stories, collect small wins, hear their guide speak, and practice useful phrases they can share with family.</p>
          </details>
          <details>
            <summary>Can our family language be part of the lessons?</summary>
            <p>That’s the heart of the experience. Lessons draw on family moments, traditions, and everyday conversations so new words feel connected to real life.</p>
          </details>
          <details>
            <summary>Which language should I choose first?</summary>
            <p>Choose the language you’d most like to speak with family and community. Start with a journey marked available in the picker; more will be added as they’re ready.</p>
          </details>
          <details>
            <summary>Can children learn at their own pace?</summary>
            <p>Yes. Lessons are short, learners can replay and retry, and progress is built around steady practice rather than pressure.</p>
          </details>
          <details>
            <summary>How does progress work?</summary>
            <p>Children practice a little at a time, revisit lessons whenever they like, and celebrate each step they complete.</p>
          </details>
          <details>
            <summary>Can families join in?</summary>
            <p>Absolutely. Learners can bring a phrase into a real conversation at home and share the stories and traditions that matter to their family.</p>
          </details>
        </div>
      </section>

      <footer className="site-footer">
        <a className="wordmark wordmark-footer" href="#" aria-label="Apni Boli home">
          <span className="wordmark-mark" aria-hidden="true">✳</span>
          <span>apni boli</span>
        </a>
        <p>Keep the language of home close.</p>
        <span className="footer-note">A little closer to your roots, every day.</span>
      </footer>
    </main>
  );
}
