import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleHelp,
  CreditCard,
  Heart,
  House,
  Plane,
  ReceiptText,
  ShieldCheck,
  UsersRound,
  Utensils,
} from "lucide-react";
import NavbarPublic from "../components/NavbarPublic";
import FooterPublic from "../components/FooterPublic";

const photo = (id, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;

const features = [
  {
    icon: <ReceiptText size={20} />,
    number: "01",
    title: "Add it while it’s fresh",
    body: "Add a bill in the form or describe it by chat and voice. The assistant asks for missing details and lets you review before saving.",
  },
  {
    icon: <UsersRound size={20} />,
    number: "02",
    title: "See where it goes",
    body: "A clear category chart shows how trip spending adds up. Split evenly, by exact amount or by percentage.",
  },
  {
    icon: <Heart size={20} />,
    number: "03",
    title: "Keep things easy",
    body: "Everyone can see the running balance. Settle when you’re ready, without the spreadsheet.",
  },
];

const moments = [
  {
    title: "The long weekend",
    label: "TRIPS",
    image: photo("photo-1501785888041-af3ef285b470", 900),
    icon: <Plane size={16} />,
  },
  {
    title: "The shared kitchen",
    label: "ROOMMATES",
    image: photo("photo-1522771739844-6a9f6d5f14af", 900),
    icon: <House size={16} />,
  },
  {
    title: "The dinner that ran late",
    label: "EVERYDAY",
    image: photo("photo-1528605248644-14dd04022da1", 900),
    icon: <Utensils size={16} />,
  },
];

const LandingPage = () => {
  const reduceMotion = useReducedMotion();
  const reveal = {
    initial: reduceMotion ? false : { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.18 },
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  };

  return (
    <>
      <Helmet>
        <title>SplitDash — Shared expenses, minus the awkward bit</title>
        <meta name="description" content="Keep track of shared expenses with friends, family and roommates. Add costs by chat or voice, see spending charts, split bills and settle up." />
        <link rel="canonical" href="https://splitdash.app/" />
      </Helmet>

      <div className="site-shell">
        <NavbarPublic />

        <main>
          <section className="home-hero">
            <div className="hero-copy">
              <div className="eyebrow"><span className="eyebrow-dot" /> A lighter way to split the bill</div>
              <motion.h1
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: "easeOut" }}
              >
                Good times.<br />
                <span>Clear tabs.</span>
              </motion.h1>
              <p className="hero-lede">
                Add shared expenses by chat or voice. The assistant asks for
                missing details and lets you review before saving, so trips,
                groceries and dinners stay easy to split.
              </p>
              <div className="hero-actions">
                <Link to="/demo" className="button-primary">
                  Try it before you sign up <ArrowUpRight size={17} />
                </Link>
                <Link to="/how-it-works" className="button-text">
                  See how it works <ArrowRight size={16} />
                </Link>
              </div>
              <Link to="/login" className="hero-signup-link">Already know what you need? Start your own group.</Link>
              <div className="hero-assurance">
                <span><Check size={14} /> Free to use</span>
                <span><Check size={14} /> No bank connection</span>
                <span><Check size={14} /> Shareable group links</span>
              </div>
            </div>

            <motion.div
              className="hero-art"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.12 }}
            >
              <div className="hero-photo-wrap">
                <img
                  src={photo("photo-1528605248644-14dd04022da1", 1400)}
                  alt="Friends sharing a meal around a table"
                  loading="eager"
                />
                <div className="hero-image-caption">
                  <span className="caption-kicker">A little less keeping score</span>
                  <span>More being there.</span>
                </div>
              </div>
              <motion.div
                className="floating-balance-card"
                animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
              >
                <div className="mini-card-top">
                  <span className="mini-icon"><CreditCard size={16} /></span>
                  <span>WEEKEND AWAY</span>
                  <span className="mini-online" />
                </div>
                <strong>Looking good.</strong>
                <p>3 friends · 8 expenses</p>
                <div className="mini-card-rule" />
                <div className="mini-balance-row"><span>Sam owes Alex</span><b>₹840</b></div>
                <div className="mini-balance-row"><span>Riya is settled</span><b className="settled-mark"><Check size={13} /> All good</b></div>
              </motion.div>
              <div className="hero-sticker"><span>less math</span><ArrowDownRight size={19} /></div>
            </motion.div>
          </section>

          <section className="proof-strip" aria-label="SplitDash values">
            <p>Money stuff, made more human.</p>
            <div><ShieldCheck size={17} /><span>Your bank stays yours</span></div>
            <div><UsersRound size={17} /><span>Works for the whole group</span></div>
            <div><CircleHelp size={17} /><span>Easy to pick up</span></div>
          </section>

          <section className="section how-section" id="how">
            <motion.div className="section-heading" {...reveal}>
              <span className="eyebrow">THE SHORT VERSION</span>
              <h2>Three small steps.<br /><span>One less thing to remember.</span></h2>
              <p>No complicated setup. Just enough structure to keep shared spending fair.</p>
            </motion.div>
            <div className="feature-grid">
              {features.map((feature) => (
                <motion.article className="feature-card" key={feature.number} {...reveal}>
                  <div className="feature-card-top">
                    <span className="feature-icon">{feature.icon}</span>
                    <span className="feature-number">{feature.number}</span>
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.body}</p>
                </motion.article>
              ))}
            </div>
          </section>

          <section className="moments-section">
            <div className="moments-heading">
              <div>
                <span className="eyebrow">MADE FOR REAL LIFE</span>
                <h2>Not just one kind<br />of group.</h2>
              </div>
              <p>One place for the little costs that come with doing life together.</p>
            </div>
            <div className="moment-grid">
              {moments.map((moment, index) => (
                <motion.article
                  className={`moment-card moment-card-${index + 1}`}
                  key={moment.label}
                  initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                >
                  <img src={moment.image} alt="" loading="lazy" />
                  <div className="moment-overlay" />
                  <span className="moment-label">{moment.icon}{moment.label}</span>
                  <h3>{moment.title}</h3>
                </motion.article>
              ))}
            </div>
          </section>

          <section className="closing-section">
            <div className="closing-orbit" aria-hidden="true" />
            <div className="closing-copy">
              <span className="eyebrow">GOOD COMPANY. CLEAN SLATE.</span>
              <h2>Make the memories.<br /><span>We’ll keep the math.</span></h2>
              <p>Start a group in a minute. Bring your friends along whenever you’re ready.</p>
              <Link to="/demo" className="button-primary button-light">
                Try a sample group <ArrowUpRight size={17} />
              </Link>
            </div>
          </section>
        </main>
        <FooterPublic />
      </div>
    </>
  );
};

export default LandingPage;
