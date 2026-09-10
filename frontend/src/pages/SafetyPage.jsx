import { Link } from "react-router-dom";
import PublicLayout from "../components/PublicLayout";
import { Article, Section, CheckCta } from "../components/Article";

function SafetyPage() {
  return (
    <PublicLayout>
      <Article
        kicker="Learn"
        title="Staying safe online"
        lede="Most online shopping in Kenya happens across Instagram, WhatsApp, and M-Pesa — not on one website. That gap is where people lose money. These habits close it a little."
      >
        <Section title="Check before you pay">
          <p>
            Before you send anything, search the till, phone, or handle on SafeSend. If other people
            have reported the same seller, you want to know that while you still have a choice.
          </p>
        </Section>
        <Section title="Do not pay the full amount first">
          <p>
            A common pattern in reports is: pay now, goods never arrive. Ask to inspect the item, meet
            in a public place, or use cash on delivery. A seller who will only take a large deposit over
            M-Pesa and then go quiet is a reason to pause.
          </p>
        </Section>
        <Section title="Keep the trail">
          <p>
            Save the chat, the Instagram post, and every M-Pesa message. If something goes wrong, that
            is the evidence that helps you — and the next buyer, if you{" "}
            <Link to="/app/report" className="font-medium text-primary hover:underline">
              report the seller
            </Link>
            .
          </p>
        </Section>
        <Section title="Treat urgency as a warning">
          <p>
            “Last one”, “price expires in 10 minutes”, “pay this till, not the one on the page” — those
            lines show up in a lot of complaints. Slow the conversation down. A genuine seller can wait
            while you check.
          </p>
        </Section>
        <Section title="Same name, new account">
          <p>
            A banned Instagram page can reopen under a look-alike handle and keep the same till number.
            Checking more than one identifier — till and handle, or phone and business name — catches
            that more often than checking only the profile photo.
          </p>
        </Section>
        <CheckCta />
      </Article>
    </PublicLayout>
  );
}

export default SafetyPage;
