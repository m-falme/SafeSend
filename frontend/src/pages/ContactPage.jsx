import { Link } from "react-router-dom";
import PublicLayout from "../components/PublicLayout";
import { Article, Section } from "../components/Article";

function ContactPage() {
  return (
    <PublicLayout>
      <Article
        kicker="Company"
        title="Contact"
        lede="There is no live support inbox on SafeSend yet. Use the product for the two things it is built to do — checking a seller, or reporting one."
      >
        <Section title="Check a seller">
          <p>
            If you are about to pay someone and want to know whether they have been reported, start an
            investigation. You do not need an account.
          </p>
          <p>
            <Link
              to="/app"
              className="inline-flex rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Check a seller
            </Link>
          </p>
        </Section>
        <Section title="Report a seller">
          <p>
            If you already lost money or spotted a scam, a report is the most useful message you can
            send. It is what the next buyer will see.
          </p>
          <p>
            <Link
              to="/app/report"
              className="inline-flex rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-accent"
            >
              Report a seller
            </Link>
          </p>
        </Section>
        <Section title="Everything else">
          <p>
            Questions about how scores work are answered on{" "}
            <Link to="/understanding-risk" className="font-medium text-primary hover:underline">
              Understanding risk
            </Link>
            . How the product is built is on{" "}
            <Link to="/how-it-works" className="font-medium text-primary hover:underline">
              How it works
            </Link>
            . We will not invent a contact email here until there is a real one to publish.
          </p>
        </Section>
      </Article>
    </PublicLayout>
  );
}

export default ContactPage;
