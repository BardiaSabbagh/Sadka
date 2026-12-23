import { Glow } from "@/components/Glow/Glow";
import { Sculpture } from "@/components/Sculpture/Sculpture";
import { briefIntro, briefLabels } from "@/content/brief";
import { services } from "@/content/services";
import { site } from "@/content/site";
import styles from "./Hero.module.css";

/** First page: the name across the whole screen, in front of slow light with the logo in it. */
export function Hero() {
  return (
    <section className={`${styles.hero} navy`} data-tone="navy" id="top">
      <Glow />
      <div className={styles.middle}>
        <h1 aria-label={site.nameFa}>
          <span className={styles.name} lang="en" dir="ltr" aria-hidden="true">
            {[...site.nameEn].map((letter, i) => (
              <span key={i}>
                <span style={{ animationDelay: `${0.95 + i * 0.07}s` }}>{letter}</span>
              </span>
            ))}
          </span>
        </h1>
        <div className={styles.facts}>
          <p lang="en" dir="ltr">
            {site.slogan}
          </p>
          <ul>
            {services
              .filter((service) => !service.ordered)
              .map((service) => (
                <li key={service.id}>{service.title}</li>
              ))}
          </ul>
        </div>
      </div>
      <div className={`${styles.bottom} small`}>
        <p>{site.scrollHint}</p>
        <p lang="en" dir="ltr">
          {site.credit}
        </p>
      </div>
      <aside className={`${styles.card} cream small`} aria-label={briefLabels.submit}>
        <div className={styles.picture}>
          <Sculpture shape="mark" slabs={11} depth={0.3} on="navy" />
        </div>
        <div>
          <p>{briefIntro.lead}</p>
          <a href="#process">{briefLabels.submit}</a>
        </div>
      </aside>
    </section>
  );
}
