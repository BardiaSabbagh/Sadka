import { ScrollLinks } from "@/components/ScrollLinks";
import { Opening } from "@/components/Opening/Opening";
import { Header } from "@/components/Header/Header";
import { Hero } from "@/components/Hero/Hero";
import { Advantages } from "@/components/Advantages/Advantages";
import { Receipt } from "@/components/Receipt/Receipt";
import { Services } from "@/components/Services/Services";
import { Team } from "@/components/Team/Team";
import { Work } from "@/components/Work/Work";
import { Brief } from "@/components/Brief/Brief";
import { Contact } from "@/components/Contact/Contact";

/** Section order here is the order on the page; navy and cream take turns. */
export default function Home() {
  return (
    <>
      <ScrollLinks />
      <Opening />
      <Header />
      <main>
        <Hero />
        <Advantages />
        <Receipt />
        <Services />
        <Team />
        <Work />
        <Brief />
      </main>
      <Contact />
    </>
  );
}
