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
            We are not a bank, not M-Pesa, not the police, and not an escrow service. SafeSend does not
            hold, move, refund, or release anyone's purchase money. We do not prosecute sellers. Identity
            verified is a reviewed name on a listing, not a promise that the seller is safe to pay.
          </p>
        </Section>
        <Section title="What Identity verified is for">
          <p>
            A verified seller has claimed this shop in public: they paid 200 KES from an M-Pesa number
            they control, and a reviewer matched their legal name and ID to the listing. Buyers see that
            name. The shop is then tied to a person and a registered number, so there is someone to hold
            to account — not just a handle that can disappear overnight.
          </p>
          <p>
            That is still not a guarantee they will deliver. Reports and the trust score stay on the
            profile. Checking stays free for buyers.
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
