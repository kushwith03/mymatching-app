import { LegalLayout } from "../components/LegalLayout";

export default function SafetyGuidelines() {
  const toc = [
    { id: "safety-first", title: "1. Safety First" },
    { id: "meeting-strangers", title: "2. Meeting Strangers" },
    { id: "trust-instincts", title: "3. Trust Your Instincts" },
    { id: "identity-metrics", title: "4. Identity & Trust Metrics" },
    { id: "online-safety", title: "5. Online Safety" },
    { id: "reporting", title: "6. Reporting Incidents" },
    { id: "harassment", title: "7. Harassment Policy" },
  ];

  return (
    <LegalLayout title="Safety Guidelines" lastUpdated="June 2026" toc={toc}>
      <h2 id="safety-first">1. Safety First</h2>
      <p>
        At MyMatching, our goal is to help you meet new people in the real
        world. Your safety is our top priority, but you are ultimately
        responsible for your own well-being.
      </p>

      <h2 id="meeting-strangers">2. Meeting Strangers</h2>
      <ul>
        <li>
          <strong>Public Places:</strong> Always host and attend activities in
          well-lit, public locations.
        </li>
        <li>
          <strong>Share Your Plans:</strong> Tell a friend or family member
          where you are going and when you expect to be back.
        </li>
        <li>
          <strong>Independent Transport:</strong> Have your own way to and from
          the activity. Do not rely on a stranger for a ride.
        </li>
        <li>
          <strong>Stay Sober:</strong> Keep a clear mind. Being under the
          influence of alcohol or drugs can impair your judgment.
        </li>
        <li>
          <strong>Personal Belongings:</strong> Keep your phone, wallet, and
          keys with you at all times.
        </li>
      </ul>

      <h2 id="trust-instincts">3. Trust Your Instincts</h2>
      <p>
        If a situation or another user makes you feel uncomfortable,{" "}
        <strong>leave immediately</strong>. You do not owe anyone an explanation
        for prioritizing your safety.
      </p>

      <h2 id="identity-metrics">4. Identity & Trust Metrics</h2>
      <p>
        While we use Reliability Scores and optional Identity Verification to
        increase accountability, they are not a guarantee of safety or
        character. Always exercise the same caution you would with any stranger.
      </p>

      <h2 id="online-safety">5. Online Safety</h2>
      <ul>
        <li>
          <strong>Keep Communication on the Platform:</strong> Avoid sharing
          your phone number or social media handles until you have met in person
          and feel comfortable.
        </li>
        <li>
          <strong>Protect Personal Information:</strong> Do not share your home
          address or specific daily routines.
        </li>
      </ul>

      <h2 id="reporting">6. Reporting Incidents</h2>
      <p>If an incident occurs or you encounter suspicious behavior:</p>
      <ol>
        <li>
          <strong>Get to Safety:</strong> Remove yourself from the situation.
        </li>
        <li>
          <strong>Contact Authorities:</strong> In case of emergency or illegal
          activity, contact local law enforcement.
        </li>
        <li>
          <strong>Report to Us:</strong> Notify us as soon as possible via the
          app or at{" "}
          <a href="mailto:kushwith03@gmail.com">kushwith03@gmail.com</a>. We
          take all reports seriously and will investigate.
        </li>
      </ol>

      <h2 id="harassment">7. Harassment Policy</h2>
      <p>
        We have zero tolerance for harassment. If someone is making you feel
        unsafe or uncomfortable through persistent contact or inappropriate
        behavior, report them immediately.
      </p>
    </LegalLayout>
  );
}
