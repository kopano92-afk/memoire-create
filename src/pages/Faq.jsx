import { faqs } from "../data/faqs";
import { T, useSite } from "../data/site";
import useShop from "../design/useShop";
import Questions from "../design/Questions";
import SiteNav, { SiteFooter } from "../design/SiteNav";
import "./simple.css";

export default function Faq() {
  const { shop } = useShop();
  const { faqs: questions } = useSite();
  return (
    <div className="mc sp">
      <SiteNav />
      <main>
        <header className="sp-head"><h1 className="mc-h mc-h1"><T k="faqpage.title" /></h1></header>
        <div className="sp-body mc-paper">
          {faqs(shop.pageOptions, questions).map((group) => (
            <section className="sp-split" key={group.category}>
              <h2 className="mc-h mc-h2">{group.category}</h2>
              <Questions items={group.items} name="faq" />
            </section>
          ))}
        </div>
        <section className="sp-end">
          <h2 className="mc-h mc-h2"><T k="faqpage.more" /></h2>
          <a className="mc-btn" href="mailto:support@memoirecreate.co.za"><T k="faqpage.button" /></a>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
