import { Link } from "react-router-dom";
import PublicLayout from "../components/PublicLayout";
import { Article, Section, CheckCta } from "../components/Article";

function AboutPage() {
  return (
    <PublicLayout>
      <Article
        kicker="Company"
        title="About SafeSend"
        lede="SafeSend is an investigation platform for Kenyan buyers who find sellers on Instagram, WhatsApp, or Facebook, then pay by M-Pesa — and currently have no shared place to check who they are dealing with."
      >
        <Section title="The gap">
          <p>
            Instagram sees the post. WhatsApp sees the chat. M-Pesa sees the payment. None of them see
            the full story, and scammers move across all three. Buyers are left with instinct and a few
            screenshots in a group chat. We built a shared memory instead.
          </p>
        </Section>
        <Section title="What we are">
          <p>
            A place to check a seller against community reports, with an explanation of why a match
            matters. Checking is free and always will be for buyers — charging people to find out if
            they are about to be scammed would defeat the point.
          </p>
        </Section>
        <Section title="What we are not">
          <p>
            We are not a bank, not M-Pesa, and not an escrow service. SafeSend does not hold, move, or
            release anyone's purchase money. Seller verification, when it ships, is a badge a seller can
            request — and during this build, any payment step is sandbox-only, with no real funds.
          </p>
        </Section>
        <Section title="Who it is for">
          <p>
            Buyers who want evidence before they pay. Legitimate sellers who want a public record that
            is not just a self-written bio. And anyone who has already been burned and is willing to{" "}
            <Link to="/app/report" className="font-medium text-primary hover:underline">
              report it
            </Link>{" "}
            so the next person does not repeat the same till number.
          </p>
        </Section>
        <CheckCta />
      </Article>
    </PublicLayout>
  );
}

export default AboutPage;
