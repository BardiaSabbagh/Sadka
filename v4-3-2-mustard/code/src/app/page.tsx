import { ScrollLinks } from "@/components/ScrollLinks";
import { Header } from "@/components/Header/Header";
import { Hero } from "@/components/Hero/Hero";
import { Advantages } from "@/components/Advantages/Advantages";
import { Receipt } from "@/components/Receipt/Receipt";
import { Services } from "@/components/Services/Services";
import { Team } from "@/components/Team/Team";
import { PixelSeam, SeamRoom } from "@/components/PixelSeam/PixelSeam";
import { Work } from "@/components/Work/Work";
import { SidePass } from "@/components/SidePass/SidePass";
import { Brief } from "@/components/Brief/Brief";
import { Contact } from "@/components/Contact/Contact";

const NAVY = "#001520";
const CREAM = "#ece1c2";
const MUSTARD = "#d19a2a";

/**
 * Section order here is the order on the page. The last three borders are pixel transitions;
 * they take the colours of the sections around them (values from tokens.css).
 */
export default function Home() {
  return (
    <>
      <ScrollLinks />
      <Header />
      <main>
        <Hero />
        <Advantages />
        <Receipt />
        <Services />
        <Team />
        <Work
          entrance={<PixelSeam from={CREAM} to={NAVY} fromInk={NAVY} toInk={MUSTARD} seed={23} />}
        />
        <SeamRoom color={NAVY} />
        <SidePass
          from={
            <Brief
              entrance={
                <PixelSeam from={NAVY} to={CREAM} fromInk={MUSTARD} toInk={NAVY} seed={31} />
              }
            />
          }
          fromId="process"
          fromColor={CREAM}
          to={
            <Contact
              entrance={
                <PixelSeam sideways from={CREAM} to={NAVY} fromInk={NAVY} toInk={MUSTARD} seed={47} />
              }
            />
          }
          toId="contact"
        />
      </main>
    </>
  );
}
