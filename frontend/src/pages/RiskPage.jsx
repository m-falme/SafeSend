import PublicLayout from "../components/PublicLayout";
import { Article, Section, CheckCta } from "../components/Article";

function RiskPage() {
  return (
    <PublicLayout>
      <Article
        kicker="Learn"
        title="Understanding risk"
        lede="SafeSend scores what the community has reported. A high score is not a court finding, and a clean record is not a guarantee. Here is how to read what you see."
      >
        <Section title="Trust score (0–100)">
          <p>
            Lower means more reason for caution; higher means fewer matching complaints in what we
            searched. The number is based on the evidence you submitted and the reports we compared it
            to — not on a private relationship with the seller. A profile with no high-risk reports is
            not a 100: medium, unverified, and even “looks clean” still leave room for doubt, and we
            never score anyone fully trustworthy.
          </p>
        </Section>
        <Section title="Risk levels">
          <p>
            <strong className="text-foreground">High risk</strong> — several reports line up with what
            you typed: the same till, phone, handle, or a very similar story. Pause before you pay.
          </p>
          <p>
            <strong className="text-foreground">Medium risk</strong> — some overlap, but not a clear
            pattern. Ask more questions, or insist on seeing the item.
          </p>
          <p>
            <strong className="text-foreground">Low risk / looks clean</strong> — we did not find
            matching complaints. That can mean the seller is fine, or that nobody has reported them yet.
          </p>
          <p>
            <strong className="text-foreground">Unverified</strong> — a fresh community report that has
            not been reviewed. Treat it as one person's account, not as confirmed fact.
          </p>
        </Section>
        <Section title="Identity verified">
          <p>
            Identity verified means someone paid 200 KES and an admin matched a legal name and ID to
            this listing. You will see the listed name. You will not see the ID number or photo. The
            badge is not a safety rating — a verified seller can still have reports, and an unverified
            seller can still be honest.
          </p>
        </Section>
        <Section title="What SafeSend will not do">
          <p>
            We will not call someone a scammer as a legal conclusion. We will not hold your payment or
            act as escrow. We will not promise that a seller with no reports is safe. The decision to
            send money is always yours.
          </p>
        </Section>
        <Section title="If the picture is mixed">
          <p>
            Read the matched reports, not just the badge. Two people describing the same till and the
            same “pay first” chat is stronger than one vague complaint. When you are unsure, do not
            send the full amount.
          </p>
        </Section>
        <CheckCta />
      </Article>
    </PublicLayout>
  );
}

export default RiskPage;
