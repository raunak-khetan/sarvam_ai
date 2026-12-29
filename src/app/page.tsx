import Image from "next/image";
import Link from "next/link";
import SignOutButton from "@/components/SignOutButton";
import { createClient } from "@/lib/supabase/server";

const features = [
  {
    number: "01",
    title: "Stories kids can step into",
    description: "Fly a kite, visit family, and step into everyday moments that bring a story to life.",
    image: "/kite.png",
    imageAlt: "A kite ready for a story in the sky",
    label: "Imagine · Explore · Play",
    color: "story",
  },
  {
    number: "02",
    title: "A guide who cheers you on",
    description: "Listen to a familiar guide, tell the story back, and get kind encouragement as you go.",
    image: "/ai dadi.png",
    imageAlt: "Dadi, a warm learning guide",
    label: "Listen · Speak · Grow",
    color: "guide",
  },
  {
    number: "03",
    title: "Tell it back",
    description: "Retell each story in your own words and get kind feedback about the moments you remembered.",
    image: "/roller.png",
    imageAlt: "Colorful rangoli decoration",
    label: "Listen · Imagine · Retell",
    color: "play",
  },
  {
    number: "04",
    title: "Stories for real family life",
    description: "Hear the kinds of stories and moments families love to share across generations.",
    image: "/dish.png",
    imageAlt: "A family meal",
    label: "Learn it · Bring it home",
    color: "family",
  },
];

export default async function Home() {
  let accountState: "guest" | "profile-needed" | "ready" = "guest";
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase.from("learner_profiles").select("user_id").eq("user_id", user.id).maybeSingle();
        accountState = profile ? "ready" : "profile-needed";
      }
    } catch {
      accountState = "guest";
    }
  }

  return (
    <main className="site-frame">
      <header className="site-header">
        <a className="wordmark" href="#" aria-label="Apni Boli home">
          <span className="wordmark-mark" aria-hidden="true">✳</span>
          <span>apni boli</span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#approach">Our approach</a>
          <a href="#stories">Story boards</a>
          <a href="#personal-practice">Make your own phrase</a>
          <a href="#faq">FAQs</a>
        </nav>
        <div className="home-account-actions">
          {accountState === "ready" ? <Link className="header-cta" href="/onboarding?edit=1">Edit profile <span aria-hidden="true">✎</span></Link> : accountState === "profile-needed" ? <Link className="header-cta" href="/onboarding">Finish profile <span aria-hidden="true">→</span></Link> : <Link className="header-cta" href="/auth">Sign in <span aria-hidden="true">↗</span></Link>}
          {accountState !== "guest" && <SignOutButton className="home-signout-button" />}
        </div>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow eyebrow-light">Your roots · Your language · Your story</p>
          <h1 id="hero-title">FIND YOUR WAY<br />BACK <span>TO HOME.</span></h1>
          <p className="hero-description">
            Bring your family’s language closer through familiar stories, playful speaking,
            and the words you want to say to people you love.
          </p>
          <div className="hero-actions">
            <a className="button button-light" href="/journey">Start your journey <span aria-hidden="true">→</span></a>
            <a className="text-link text-link-light" href="#personal-practice">Practise your own words</a>
            <a className="text-link text-link-light" href="#approach">See how it works</a>
          </div>
          <p className="hero-note">Choose from 11 languages and find your way back to home.</p>
        </div>

        <div className="hero-art" aria-label="Dadi, your guide through stories in the language you choose">
          <div className="sun-orbit" aria-hidden="true" />
          <Image
            className="dadi-avatar"
            src="/ai%20dadi.png"
            alt="Dadi, your friendly language learning guide"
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
          <a className="vision-link" href="/auth?mode=signup">Find your first language <span aria-hidden="true">→</span></a>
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
            Stories, imagination, and playful retelling help children build a connection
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

      <section className="modes-section" id="stories">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Two ways to keep your language close</p>
            <h2>Play a little.<br />Live a story.</h2>
          </div>
          <p className="section-side-note">
            Build confidence with a playful level path, or settle into an illustrated story
            board and retell the moments that stayed with you.
          </p>
        </div>
        <div className="modes-grid">
          <article className="mode-card mode-card--personal phrase-mode-card" id="personal-practice">
            <span className="story-label">Mode 03 · Your words, your way</span>
            <h3>Practise what you want to say</h3>
            <p>
              Write a thought in English or Hindi. Dadi will say it in the language you’re
              learning, then listen as you try it and give you kind feedback.
            </p>
            <div className="phrase-mode-steps" aria-hidden="true"><span>Write</span><b>→</b><span>Listen</span><b>→</b><span>Speak</span></div>
            <Link className="button app-primary-button" href="/auth?mode=signup&next=/practice">
              Try your own phrase <span aria-hidden="true">→</span>
            </Link>
          </article>
          <article className="mode-card mode-card--levels">
            <span className="story-label">Mode 01 · Playful path</span>
            <h3>50-Level Speaking Game</h3>
            <p>
              Clear a small speaking challenge to move along the path, celebrate each win,
              and build confidence at your own pace.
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
            <Link className="button app-primary-button" href="/levels">
              Open the level game <span aria-hidden="true">→</span>
            </Link>
          </article>
          <article className="mode-card mode-card--stories story-board-feature">
            <span className="story-label">Mode 02 · One story board at a time</span>
            <h3>Stories from the language of home</h3>
            <p>
              Step into an illustrated tale inspired by family life and culture. Listen,
              follow along, replay a favorite moment, then tell Dadi what you remember.
            </p>
            <div className="mini-story-pills" aria-hidden="true">
              <span>🪁 Uttarayan</span>
              <span>🍽️ Family Dinner</span>
              <span>🏡 Visiting Dadi</span>
            </div>
            <a className="button learn-secondary" href="/auth?mode=signup&next=/journey">
              Choose your story <span aria-hidden="true">→</span>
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
            <p>Children explore familiar stories, collect small wins, hear their guide speak, and retell what they remember in their own words.</p>
          </details>
          <details>
            <summary>Can our family language be part of the lessons?</summary>
            <p>That’s the heart of the experience. Stories draw on family moments and traditions so learning feels connected to real life.</p>
          </details>
          <details>
            <summary>Which language should I choose first?</summary>
            <p>Choose the language you’d most like to speak with family and community. Start with a journey marked available in the picker; more will be added as they’re ready.</p>
          </details>
          <details>
            <summary>Can children learn at their own pace?</summary>
            <p>Yes. Stories are short, children can replay and retell them, and progress comes through steady curiosity rather than pressure.</p>
          </details>
          <details>
            <summary>How does progress work?</summary>
            <p>Children practice a little at a time, revisit lessons whenever they like, and celebrate each step they complete.</p>
          </details>
          <details>
            <summary>Can families join in?</summary>
            <p>Absolutely. Families can listen together, share their own memories, and invite children to retell a story in their own way.</p>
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
