import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,700;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap');

  .legal-page {
    background: #faf8f5;
    min-height: 100vh;
    font-family: 'DM Sans', sans-serif;
    color: #1a1714;
    padding: 60px 24px 120px;
  }
  .legal-container {
    max-width: 800px;
    margin: 0 auto;
    background: white;
    padding: 64px;
    border-radius: 4px;
    border: 1px solid #d6cfc7;
    box-shadow: 0 10px 30px rgba(0,0,0,0.02);
  }
  .legal-title {
    font-family: 'Playfair Display', serif;
    font-size: 40px;
    font-weight: 400;
    margin-bottom: 8px;
    color: #1a1714;
  }
  .legal-updated {
    font-size: 13px;
    color: #8a8178;
    margin-bottom: 48px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }
  .legal-content h2 {
    font-family: 'Playfair Display', serif;
    font-size: 24px;
    font-weight: 500;
    margin: 40px 0 16px;
    color: #1a1714;
    border-bottom: 1px solid #d6cfc7;
    padding-bottom: 8px;
  }
  .legal-content p, .legal-content li {
    font-size: 15px;
    line-height: 1.7;
    color: #4a453e;
    margin-bottom: 16px;
  }
  .legal-content ul {
    margin-bottom: 24px;
    padding-left: 24px;
  }
  .legal-content li {
    margin-bottom: 8px;
  }
  .legal-table {
    width: 100%;
    border-collapse: collapse;
    margin: 24px 0;
    font-size: 14px;
  }
  .legal-table th, .legal-table td {
    border: 1px solid #d6cfc7;
    padding: 12px 16px;
    text-align: left;
    vertical-align: top;
  }
  .legal-table th {
    background: #f2ede7;
    font-weight: 600;
    color: #1a1714;
  }
  .back-btn {
    background: none;
    border: none;
    cursor: pointer;
    font-family: 'DM Sans', sans-serif;
    color: #8a8178;
    margin-bottom: 32px;
    font-size: 14px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    transition: color 0.2s;
  }
  .back-btn:hover {
    color: #1a1714;
  }
  
  @media (max-width: 768px) {
    .legal-page { padding: 40px 16px 80px; }
    .legal-container { padding: 32px 24px; }
    .legal-title { font-size: 32px; }
    .legal-table, .legal-table tbody, .legal-table tr, .legal-table th, .legal-table td {
      display: block;
      width: 100%;
    }
    .legal-table tr { margin-bottom: 16px; border-bottom: 2px solid #d6cfc7; }
    .legal-table td, .legal-table th { border: none; border-bottom: 1px solid #f2ede7; }
  }
`;

export default function PrivacyPolicy() {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <style>{css}</style>
      <div className="legal-page">
        <div className="legal-container">
          <button className="back-btn" onClick={() => navigate(-1)}>
            ← Back
          </button>
          
          <h1 className="legal-title">Privacy Policy</h1>
          <div className="legal-updated">Last updated: 30/08/2026</div>

          <div className="legal-content">
            <p>
              Mémoire Create (Pty) Ltd (trading as "Mémoire", "Mémoire Create", <strong>"we"</strong>, <strong>"us"</strong>, or <strong>"our"</strong>) respects your privacy and is committed to protecting your personal information. This Privacy Policy explains what personal information we collect when you use memoirecreate.co.za (the "<strong>Site</strong>"), why we collect it, how long we keep it, and what rights you have over it.
            </p>
            <p>
              This policy is written to comply with the <strong>Protection of Personal Information Act 4 of 2013 ("POPIA")</strong>.
            </p>
            <p>If you do not agree with this policy, please do not use the Site.</p>

            <h2>1. Who we are</h2>
            <ul>
              <li><strong>Legal entity name:</strong> Mémoire Create (Pty) Ltd</li>
              <li><strong>Registration number:</strong> [CIPC REGISTRATION NUMBER]</li>
              <li><strong>Physical address:</strong> [PHYSICAL BUSINESS ADDRESS]</li>
              <li><strong>Information Officer:</strong> [YOUR FULL NAME]</li>
              <li><strong>Contact email for privacy queries:</strong> support@memoirecreate.co.za</li>
            </ul>
            <p>We are the "responsible party" under POPIA for the personal information described in this policy.</p>

            <h2>2. What personal information we collect</h2>
            <table className="legal-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>What we collect</th>
                  <th>Why we collect it</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Account information</strong></td>
                  <td>Name, email address, password (hashed)</td>
                  <td>To create and manage your account, and to communicate with you about your orders</td>
                </tr>
                <tr>
                  <td><strong>Delivery address</strong></td>
                  <td>Physical delivery address</td>
                  <td>Used <strong>only</strong> to deliver your printed magazine to you</td>
                </tr>
                <tr>
                  <td><strong>Contact number</strong></td>
                  <td>Phone number</td>
                  <td>Used <strong>only</strong> for order-related and delivery communication (e.g. courier updates, order status)</td>
                </tr>
                <tr>
                  <td><strong>Uploaded photos and videos</strong></td>
                  <td>Images and video clips you upload to personalise your magazine</td>
                  <td>Used to design, print, and produce your physical magazine, and to power any NFC "video memory" feature you choose to add</td>
                </tr>
                <tr>
                  <td><strong>Payment information</strong></td>
                  <td>Processed by our payment processor, Paystack</td>
                  <td>We do not store your card details ourselves — see Section 6</td>
                </tr>
                <tr>
                  <td><strong>Usage data</strong></td>
                  <td>Pages visited, device/browser type, general analytics</td>
                  <td>To maintain and improve the Site</td>
                </tr>
              </tbody>
            </table>
            <p>We do not knowingly collect special personal information (e.g. health, biometric, or religious data) as defined under POPIA, and we do not knowingly collect information from children under the age of 18 without consent from a parent or guardian, as required by POPIA.</p>

            <h2>3. How we use your information</h2>
            <p>We only use your personal information for the specific purposes below — never for anything beyond what you'd reasonably expect from ordering a personalised, printed magazine:</p>
            <ul>
              <li><strong>Email</strong> — account sign-up, order confirmations, delivery updates, and customer support communication. Where you separately opt in, we may also send you marketing communications about new templates, offers, or features — see Section 10 below.</li>
              <li><strong>Phone number</strong> — order and delivery-related communication only. We do not use your number for marketing calls or SMS without your separate consent.</li>
              <li><strong>Delivery address</strong> — used solely to ship your completed physical magazine to you. We do not use this address for any other purpose and do not share it beyond what's required to complete delivery (see Section 5).</li>
              <li><strong>Uploaded photos/videos</strong> — used to lay out, design, and physically print your personalised magazine. If you use our NFC tag feature, your uploaded video or image is also linked to a scannable tag printed in your magazine so that people who scan it can view that memory.</li>
            </ul>

            <h2>4. Automated content moderation</h2>
            <p>Before your uploaded photos or videos are used in your magazine, they are automatically screened by an AI content-moderation system (built on Amazon Web Services) to detect explicit or otherwise prohibited content. This is an automated check, not a manual human review of your images by our staff, except where content is flagged and requires manual confirmation before we act on it (e.g. rejecting an order). Flagged uploads may be rejected, and in serious cases (e.g. suspected illegal content), we may be legally required to report them to the relevant authorities.</p>

            <h2>5. Who we share your information with</h2>
            <p>We share the minimum personal information necessary with the following third parties, solely to fulfil your order:</p>
            <table className="legal-table">
              <thead>
                <tr>
                  <th>Third party</th>
                  <th>What they receive</th>
                  <th>Why</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Google Firebase / Google Cloud</strong></td>
                  <td>Account data, uploaded images/videos, order data</td>
                  <td>Our hosting, database, and file storage provider</td>
                </tr>
                <tr>
                  <td><strong>Paystack</strong></td>
                  <td>Payment details (handled directly by Paystack, not stored by us)</td>
                  <td>Payment processing</td>
                </tr>
                <tr>
                  <td><strong>Our appointed printing partner(s)</strong></td>
                  <td>Your final designed magazine file (including your uploaded photos), and your delivery address</td>
                  <td>To physically print your magazine and prepare it for courier</td>
                </tr>
                <tr>
                  <td><strong>The courier you select at checkout</strong></td>
                  <td>Your delivery address and phone number</td>
                  <td>To deliver your printed magazine to you</td>
                </tr>
                <tr>
                  <td><strong>Amazon Web Services (AWS)</strong></td>
                  <td>Uploaded images/videos (for automated moderation only)</td>
                  <td>Explicit-content detection, as described in Section 4</td>
                </tr>
              </tbody>
            </table>
            <p>Our printing partner(s) are contractually restricted to using your uploaded content solely to complete your print order, and are prohibited from retaining, reproducing, or otherwise using your content for any other purpose.</p>
            <p>We do not sell your personal information to any third party, and we do not share your information for third-party marketing purposes.</p>
            <p>If any of these third parties store or process your data outside South Africa, we take reasonable steps to ensure they provide an equivalent level of protection to that required under POPIA.</p>

            <h2>6. Payments</h2>
            <p>All payments are processed directly by <strong>Paystack</strong>, a licensed payment service provider. We do not store your full card number, CVV, or banking PIN on our own servers. Please refer to <a href="https://paystack.com/privacy" target="_blank" rel="noreferrer" style={{color: '#c9a96e'}}>Paystack's own privacy policy</a> for details on how they handle your payment information.</p>

            <h2>7. How long we keep your information</h2>
            <p>We only keep personal information for as long as necessary for the purpose it was collected, as follows:</p>
            <table className="legal-table">
              <thead>
                <tr>
                  <th>Data type</th>
                  <th>Retention period</th>
                  <th>What happens after</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Digital magazine copy / print files & drafts</strong></td>
                  <td>2 months from the date your order is shipped</td>
                  <td>Automatically and permanently deleted from our systems</td>
                </tr>
                <tr>
                  <td><strong>NFC hosted media</strong></td>
                  <td>1 year from the date of upload</td>
                  <td>Automatically and permanently deleted; the NFC tag will stop displaying content after this point</td>
                </tr>
                <tr>
                  <td><strong>NFC hosted links</strong></td>
                  <td>3 years from the date of creation</td>
                  <td>The redirect is deactivated; we are not responsible for the external link itself going offline</td>
                </tr>
                <tr>
                  <td><strong>Account information</strong></td>
                  <td>For as long as your account remains active, or as required by SA tax law</td>
                  <td>Deleted or anonymised on request, subject to legal retention obligations</td>
                </tr>
                <tr>
                  <td><strong>Payment records</strong></td>
                  <td>As required by Paystack and applicable financial regulation</td>
                  <td>Held per Paystack's own retention policy, not ours</td>
                </tr>
                <tr>
                  <td><strong>Analytics data</strong></td>
                  <td>Aggregated, non-identifying page-view statistics</td>
                  <td>N/A</td>
                </tr>
              </tbody>
            </table>

            <h2>8. Your rights under POPIA</h2>
            <p>As a data subject, you have the right to:</p>
            <ul>
              <li><strong>Access</strong> the personal information we hold about you</li>
              <li><strong>Request correction</strong> of inaccurate or outdated information</li>
              <li><strong>Request deletion</strong> of your personal information, subject to our legal obligations</li>
              <li><strong>Object</strong> to the processing of your personal information in certain circumstances</li>
              <li><strong>Withdraw consent</strong> at any time, where processing is based on your consent</li>
              <li><strong>Lodge a complaint</strong> with the Information Regulator of South Africa</li>
            </ul>
            <p>To exercise any of these rights, contact us at support@memoirecreate.co.za.</p>
            <p><strong>Information Regulator contact details:</strong><br/>
            Website: https://inforegulator.org.za<br/>
            Email: complaints.IR@justice.gov.za</p>

            <h2>9. Cookies & analytics</h2>
            <p>We use <strong>Umami</strong>, a privacy-focused analytics tool, to understand general traffic patterns on the Site. Umami does not use tracking cookies, does not collect personally identifiable information, and does not track you across other websites. The data it collects is aggregated and anonymous.</p>

            <h2>10. Marketing communications</h2>
            <p>If you opt in, we may send you occasional marketing emails about new templates, features, or promotions. We will never send you marketing emails without your consent, and every marketing email will include a clear way to unsubscribe. You can withdraw this consent at any time.</p>

            <h2>11. Security</h2>
            <p>We take reasonable technical and organisational measures to protect your personal information against loss, unauthorised access, and misuse, including secure cloud storage, restricted admin access, and encrypted payment processing via Paystack. However, no method of transmission over the internet is 100% secure.</p>

            <h2>12. Changes to this policy</h2>
            <p>We may update this Privacy Policy from time to time. The "Last updated" date at the top of this page will reflect the most recent revision.</p>

            <h2>13. Contact us</h2>
            <p>If you have any questions about this Privacy Policy or how we handle your personal information, contact us at:</p>
            <p><strong>Mémoire Create (Pty) Ltd</strong><br/>
            support@memoirecreate.co.za</p>
          </div>
        </div>
      </div>
    </>
  );
}