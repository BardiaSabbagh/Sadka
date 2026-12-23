import { Rise } from "@/components/Rise/Rise";
import { Tree } from "@/components/Tree/Tree";
import { services, servicesIntro, type Service } from "@/content/services";
import styles from "./Services.module.css";

const persian = new Intl.NumberFormat("fa-IR");

/** Every service hangs on a branch and every example on a twig; the steps follow down the line. */
export function Services() {
  return (
    <section className={`${styles.section} navy`} data-tone="navy" id="services" aria-labelledby="services-title">
      <Tree />
      <h2 id="services-title" className="title knot" data-loop>
        <Rise order={0}>{servicesIntro.title}</Rise>
      </h2>
      <div className={styles.list}>
        {services
          .filter((service) => !service.ordered)
          .map((service) => (
            <ServiceBlock key={service.id} service={service} />
          ))}
      </div>
      {services
        .filter((service) => service.ordered)
        .map((service) => (
          <Steps key={service.id} service={service} />
        ))}
      <div className="knot" data-loop>
        <Rise order={0}>
          <a href="#team" className={styles.outro}>
            {servicesIntro.outro}
          </a>
        </Rise>
      </div>
    </section>
  );
}

/** Every line rises from behind its own invisible curtain when its branch arrives. */
function ServiceBlock({ service }: { service: Service }) {
  return (
    <article className={styles.block}>
      <div data-branch>
        <h3 className={styles.name} data-bud>
          <Rise order={0}>{service.title}</Rise>
        </h3>
        <p className={styles.body}>
          <Rise order={1}>{service.body}</Rise>
        </p>
      </div>
      <ul className={styles.points}>
        {service.points?.map((point) => (
          <li key={point} data-branch="twig">
            <Rise order={0}>{point}</Rise>
          </li>
        ))}
      </ul>
    </article>
  );
}

function Steps({ service }: { service: Service }) {
  return (
    <article className={styles.steps}>
      <div className="knot" data-loop>
        <h3 className={styles.name} data-bud>
          <Rise order={0}>{service.title}</Rise>
        </h3>
        <p>
          <Rise order={1}>{service.body}</Rise>
        </p>
      </div>
      <ol>
        {service.points?.map((point, i) => (
          <li key={point} data-branch>
            <Rise order={0}>
              <b>{persian.format(i + 1)}. </b>
              {point}
            </Rise>
          </li>
        ))}
      </ol>
    </article>
  );
}
