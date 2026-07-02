import { LegalLayout } from "../components/LegalLayout";

export default function CommunityGuidelines() {
  const toc = [
    { id: "our-mission", title: "1. Our Mission" },
    { id: "prohibited-conduct", title: "2. Prohibited Conduct" },
    { id: "reliability", title: "3. Reliability & Accountability" },
    { id: "host-responsibilities", title: "4. Host Responsibilities" },
    {
      id: "participant-responsibilities",
      title: "5. Participant Responsibilities",
    },
    { id: "reporting", title: "6. Reporting Process" },
    { id: "trust-impact", title: "7. Trust System Impact" },
  ];

  return (
    <LegalLayout title="Community Guidelines" lastUpdated="June 2026" toc={toc}>
      <h2 id="our-mission">1. Our Mission</h2>
      <p>
        MyMatching is a space for real-world connection based on intent and
        trust. We prioritize accountability over growth.
      </p>

      <h2 id="prohibited-conduct">2. Prohibited Conduct</h2>
      <p>
        To maintain a safe and trustworthy community, the following are strictly
        prohibited:
      </p>
      <ul>
        <li>
          <strong>Harassment & Bullying:</strong> Any form of intimidation,
          stalking, or unwanted persistent contact.
        </li>
        <li>
          <strong>Hate Speech:</strong> Discrimination or promotion of hatred
          based on race, religion, gender, orientation, or disability.
        </li>
        <li>
          <strong>Deception:</strong> Creating fake profiles, impersonating
          others, or providing false activity information.
        </li>
        <li>
          <strong>Solicitation:</strong> Using the platform for commercial
          advertising, spam, or financial scams.
        </li>
        <li>
          <strong>Violence:</strong> Threats of physical harm or any form of
          illegal activity.
        </li>
        <li>
          <strong>Inappropriate Content:</strong> Posting sexually explicit,
          graphic, or offensive material.
        </li>
        <li>
          <strong>Privacy Violations:</strong> Recording or sharing other users'
          private information without consent.
        </li>
      </ul>

      <h2 id="reliability">3. Reliability & Accountability</h2>
      <ul>
        <li>
          <strong>Commitment:</strong> Only join activities you genuinely intend
          to attend.
        </li>
        <li>
          <strong>Check-in:</strong> Always perform the GPS check-in upon
          arrival.
        </li>
        <li>
          <strong>Cancellations:</strong> Give at least 2 hours' notice if your
          plans change.
        </li>
      </ul>

      <h2 id="host-responsibilities">4. Host Responsibilities</h2>
      <ul>
        <li>Provide clear and accurate activity descriptions.</li>
        <li>Verify attendance accurately.</li>
        <li>Manage join requests fairly.</li>
      </ul>

      <h2 id="participant-responsibilities">5. Participant Responsibilities</h2>
      <ul>
        <li>Adhere to the rules set by the host.</li>
        <li>Provide honest feedback via the review system.</li>
      </ul>

      <h2 id="reporting">6. Reporting Process</h2>
      <p>
        If you encounter a violation of these guidelines, please use the report
        feature in the app or contact{" "}
        <a href="mailto:kushwith03@gmail.com">kushwith03@gmail.com</a>.
      </p>

      <h2 id="trust-impact">7. Trust System Impact</h2>
      <p>
        Violations will result in deductions to your Reliability Score and may
        lead to temporary suspension or permanent removal from the platform.
      </p>
    </LegalLayout>
  );
}
