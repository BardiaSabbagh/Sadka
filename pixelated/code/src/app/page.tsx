import { Header } from "@/components/Header/Header";
import { Hero } from "@/components/Hero/Hero";
import { Advantages } from "@/components/Advantages/Advantages";
import { PixelSeam, SeamRoom } from "@/components/PixelSeam/PixelSeam";
import { Receipt } from "@/components/Receipt/Receipt";
import { Laptop } from "@/components/Laptop/Laptop";
import { Team } from "@/components/Team/Team";
import { Work } from "@/components/Work/Work";
import { GlitchCover } from "@/components/GlitchCover/GlitchCover";
import { SidePass } from "@/components/SidePass/SidePass";
import { Brief } from "@/components/Brief/Brief";
import { Contact } from "@/components/Contact/Contact";

/**
 * The whole site is one scroll story. Section order here is the order on the page.
 * Transitions take the backgrounds of the sections around them (values from tokens.css).
 */
export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Advantages />
        <Receipt />
        <SeamRoom color="#c51e3a" />
        <Laptop
          entrance={
            <PixelSeam from="#c51e3a" to="#351018" fromInk="#351018" toInk="#9c5563" seed={3} />
          }
        />
        <SeamRoom color="#351018" />
        <Team
          entrance={
            <PixelSeam from="#351018" to="#090607" fromInk="#9c5563" toInk="#c51e3a" seed={11} />
          }
        />
        <GlitchCover id="work" from="#1b0c10" to="#351018" fromInk="#c51e3a" toInk="#ede1c3" seed={31}>
          <Work
            entrance={
              <PixelSeam from="#090607" to="#1b0c10" fromInk="#c51e3a" toInk="#ff526b" seed={23} />
            }
          />
        </GlitchCover>
        <SidePass
          from={<Brief />}
          fromId="process"
          fromColor="#351018"
          to={
            <Contact
              entrance={
                <PixelSeam
                  sideways
                  from="#351018"
                  to="#090607"
                  fromInk="#9c5563"
                  toInk="#c51e3a"
                  seed={47}
                />
              }
            />
          }
          toId="contact"
        />
      </main>
    </>
  );
}
