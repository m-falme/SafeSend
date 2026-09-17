import { Link } from "react-router-dom";
import PublicLayout from "../components/PublicLayout";
import { Article, Section, CheckCta } from "../components/Article";

function HowItWorksPage() {
  return (
    <PublicLayout>
      <Article
        kicker="Learn"
        title="How SafeSend works"
        lede="You give us what you know about a seller. We compare it with what the community has already reported, and explain what we found — so you can decide before you send money."
      >
        <Section title="1. You submit what you have">
          <p>
            A phone number, M-Pesa till, Instagram handle, business name, pickup location, a chat
            excerpt, or a screenshot. You do not need all of them. Whatever you have is enough to start.
          </p>
        </Section>
        <Section title="2. We look through community reports">
          <p>
            SafeSend is not a simple lookup of one number. Reports come from buyers who already had a
            bad experience. We search across identifiers — the same till under a different business
            name, a handle that keeps coming back, a chat that sounds like other cases.
          </p>
          <p>
            If you attach a screenshot, we read the text from the image on our side and include that in
            the check. The picture is stored so it can show on that seller's profile later.
          </p>
        </Section>
        <Section title="3. You get an investigation, not a verdict">
          <p>
            You see a trust score, a risk level, the reports that matched, a plain-language explanation,
            and practical next steps. SafeSend does not tell you the seller is a criminal. It shows its
            work so you can choose — pay, wait, meet in person, or walk away.
          </p>
        </Section>
        <Section title="Checking is free">
          <p>
            Buyers never pay to investigate. You can run a check without an account. Sign in only if you
            want SafeSend to keep those checks in History.
          </p>
        </Section>
        <Section title="What Identity verified means">
          <p>
            Identity verified is optional, and it is for sellers. Someone applies on a shop listing, pays
            200 KES from an M-Pesa number they control, and a reviewer matches their legal name and
            national ID to that listing. The profile then shows that name. You will not see their ID
            number or photo.
          </p>
          <p>
            The point is ownership, not a safety stamp: this shop is tied to a person and a registered
            number, so they can be held to account for what they sold — not hidden behind a new handle.
            SafeSend does not recover money or take anyone to court. A verified seller can still have
            reports, and an unverified seller can still be honest. Read the score and the reports, not
            only the badge.
          </p>
        </Section>
        <Section title="If you already lost money">
          <p>
            <Link to="/app/report" className="font-medium text-primary hover:underline">
              Report the seller
            </Link>
            . That till, phone, or handle becomes part of the shared record the next buyer searches.
            Checking looks at those reports; it does not move, hold, or refund anyone's payment.
          </p>
        </Section>
        <CheckCta />
      </Article>
    </PublicLayout>
  );
}

export default HowItWorksPage;
