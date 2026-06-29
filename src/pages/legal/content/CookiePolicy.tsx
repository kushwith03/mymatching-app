import { LegalLayout } from "../components/LegalLayout";

export default function CookiePolicy() {
  const toc = [
    { id: "what-are-cookies", title: "1. What are Cookies?" },
    { id: "essential-cookies", title: "2. Essential Cookies" },
    {
      id: "third-party-cookies",
      title: "3. Advertising & Third-Party Cookies",
    },
    { id: "managing-cookies", title: "4. Managing Cookies" },
    { id: "contact", title: "5. Contact" },
  ];

  return (
    <LegalLayout title="Cookie Policy" lastUpdated="June 2026" toc={toc}>
      <h2 id="what-are-cookies">1. What are Cookies?</h2>
      <p>
        Cookies are small text files stored on your device by your web browser.
      </p>

      <h2 id="essential-cookies">2. Essential Cookies</h2>
      <p>
        MyMatching uses "Strictly Necessary" cookies to provide the core
        service:
      </p>
      <ul>
        <li>
          <strong>Authentication:</strong> <code>access_token</code> and{" "}
          <code>refresh_token</code> (HttpOnly) are used to manage your session.
        </li>
        <li>
          <strong>Security:</strong> <code>csrf_token</code> is used to prevent
          cross-site request forgery attacks.
        </li>
        <li>
          <strong>Preferences:</strong> Small local storage or cookies may be
          used to remember UI preferences like dark mode.
        </li>
      </ul>
      <p>
        These cookies are essential and cannot be opted out of if you wish to
        use the platform.
      </p>

      <h2 id="third-party-cookies">3. Advertising & Third-Party Cookies</h2>
      <p>
        Currently, MyMatching does <strong>NOT</strong> serve third-party
        advertising cookies for tracking or behavioral targeting. However,
        third-party services we use (like Maps) may set their own cookies to
        facilitate their functionality. We recommend reviewing the privacy
        policies of our third-party providers.
      </p>

      <h2 id="managing-cookies">4. Managing Cookies</h2>
      <p>
        You can manage cookies through your browser settings. Deleting essential
        cookies will log you out and may break platform security features.
      </p>

      <h2 id="contact">5. Contact</h2>
      <p>
        For questions regarding our use of cookies, contact{" "}
        <a href="mailto:kushwith03@gmail.com">kushwith03@gmail.com</a>.
      </p>
    </LegalLayout>
  );
}
