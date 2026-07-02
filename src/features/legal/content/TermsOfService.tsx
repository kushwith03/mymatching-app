import { LegalLayout } from "../components/LegalLayout";

export default function TermsOfService() {
  const toc = [
    { id: "introduction", title: "1. Introduction" },
    { id: "eligibility", title: "2. Eligibility" },
    { id: "account-registration", title: "3. Account Registration" },
    { id: "user-content", title: "4. User-Generated Content" },
    { id: "host-responsibilities", title: "5. Host Responsibilities" },
    { id: "cancellations", title: "6. Activity Join Requests & Cancellations" },
    { id: "trust-engine", title: "7. Trust Engine & Accountability" },
    { id: "suspension", title: "8. Account Suspension and Termination" },
    { id: "disclaimers", title: "9. Disclaimers" },
    { id: "liability", title: "10. Limitation of Liability" },
    { id: "changes", title: "11. Changes to Terms" },
    { id: "contact", title: "12. Contact" },
  ];

  return (
    <LegalLayout title="Terms of Service" lastUpdated="June 2026" toc={toc}>
      <h2 id="introduction">1. Introduction</h2>
      <p>
        Welcome to MyMatching. By accessing or using our platform, you agree to
        be bound by these Terms of Service. MyMatching is an intent-first
        marketplace for real-world activities.
      </p>

      <h2 id="eligibility">2. Eligibility</h2>
      <p>
        You must be at least 18 years old to use this platform. By using
        MyMatching, you represent and warrant that you meet this requirement.
      </p>

      <h2 id="account-registration">3. Account Registration</h2>
      <p>
        To access most features, you must register for an account using a valid
        phone number or supported third-party authentication (e.g., Google). You
        are responsible for maintaining the confidentiality of your account
        credentials.
      </p>

      <h2 id="user-content">4. User-Generated Content</h2>
      <p>
        You retain ownership of the content you post on MyMatching (e.g.,
        activity descriptions, profile photos, reviews). However, by posting
        content, you grant MyMatching a non-exclusive, worldwide, royalty-free
        license to use, copy, reproduce, process, adapt, modify, publish,
        transmit, display, and distribute such content in connection with the
        operation of the platform. You represent and warrant that you have all
        rights necessary to grant this license and that your content does not
        violate any third-party rights.
      </p>

      <h2 id="host-responsibilities">5. Host Responsibilities</h2>
      <p>
        As a host, you are solely responsible for the activities you create. You
        must:
      </p>
      <ul>
        <li>Provide accurate and non-misleading descriptions.</li>
        <li>
          Ensure the activity complies with all local laws and regulations.
        </li>
        <li>Manage your attendee list responsibly and fairly.</li>
        <li>
          Verify attendance accurately through the platform's check-in
          mechanisms.
        </li>
      </ul>
      <p>
        MyMatching does not supervise or control activities and is not
        responsible for any incidents occurring during them.
      </p>

      <h2 id="cancellations">6. Activity Join Requests & Cancellations</h2>
      <ul>
        <li>
          <strong>Join Requests:</strong> Hosts have full discretion to approve
          or reject participants based on their profiles and trust metrics.
        </li>
        <li>
          <strong>Cancellations:</strong>
          <ul>
            <li>
              <strong>Participant Late Cancellation:</strong> Canceling less
              than 2 hours before an activity triggers a Reliability Score
              penalty.
            </li>
            <li>
              <strong>No-Show:</strong> Failing to attend without canceling
              triggers a severe Reliability Score penalty and potential
              temporary ban.
            </li>
            <li>
              <strong>Host Cancellation:</strong> Hosts should avoid canceling
              activities unless absolutely necessary. Frequent host
              cancellations may result in account review.
            </li>
          </ul>
        </li>
      </ul>

      <h2 id="trust-engine">7. Trust Engine & Accountability</h2>
      <p>The platform employs a Trust Engine to ensure reliability.</p>
      <ul>
        <li>
          <strong>GPS Check-in:</strong> You agree to share your GPS location
          for the sole purpose of verifying attendance at activities.
        </li>
        <li>
          <strong>Reliability Score:</strong> Your actions (e.g., no-shows, late
          cancellations) will impact your Reliability Score.
        </li>
        <li>
          <strong>Penalties:</strong> Violations of platform rules will result
          in score deductions and potential temporary or permanent bans.
        </li>
      </ul>

      <h2 id="suspension">8. Account Suspension and Termination</h2>
      <p>
        MyMatching reserves the right to suspend or terminate your account at
        our sole discretion, without notice, for conduct that we believe
        violates these Terms, our Community Guidelines, or is otherwise harmful
        to other users, us, or third parties, or for any other reason. You may
        terminate your account at any time by contacting support.
      </p>

      <h2 id="disclaimers">9. Disclaimers</h2>
      <p>
        MyMatching facilitates connections for real-world activities but does
        not employ users or guarantee safety. All interactions occur at your own
        risk. Identity verification (if applicable) confirms identity
        information only and does not guarantee conduct or trustworthiness.
      </p>

      <h2 id="liability">10. Limitation of Liability</h2>
      <p>
        To the maximum extent permitted by law, MyMatching shall not be liable
        for any indirect, incidental, special, consequential, or punitive
        damages resulting from your use of the platform or interactions with
        other users.
      </p>

      <h2 id="changes">11. Changes to Terms</h2>
      <p>
        We may update these terms from time to time. We will notify you of any
        significant changes, and your continued use of the platform constitutes
        acceptance of the updated terms.
      </p>

      <h2 id="contact">12. Contact</h2>
      <p>
        For any questions regarding these terms, please contact us at{" "}
        <a href="mailto:kushwith03@gmail.com">kushwith03@gmail.com</a>.
      </p>
    </LegalLayout>
  );
}
