import { LegalLayout } from "../components/LegalLayout";

export default function PrivacyPolicy() {
  const toc = [
    { id: "information-we-collect", title: "1. Information We Collect" },
    { id: "how-we-use", title: "2. How We Use Your Information" },
    { id: "third-party", title: "3. Third-Party Service Disclosures" },
    {
      id: "identity-verification",
      title: "4. Future Identity Verification Consent",
    },
    { id: "your-rights", title: "5. Your Rights" },
    { id: "data-retention", title: "6. Data Retention" },
    { id: "security", title: "7. Security" },
    { id: "contact-us", title: "8. Contact Us" },
  ];

  return (
    <LegalLayout title="Privacy Policy" lastUpdated="June 2026" toc={toc}>
      <h2 id="information-we-collect">1. Information We Collect</h2>
      <p>
        We collect information to provide and improve the MyMatching experience:
      </p>
      <h3 className="text-lg font-bold text-gray-900 mt-6 mb-3">
        Data Categories
      </h3>
      <div className="overflow-x-auto my-6 border border-gray-200 rounded-xl shadow-sm not-prose">
        <table className="w-full text-left text-sm text-gray-600">
          <thead className="bg-gray-50 text-gray-900 font-black uppercase tracking-wider text-[10px] border-b border-gray-200">
            <tr>
              <th className="px-6 py-4">Category</th>
              <th className="px-6 py-4">Data Elements</th>
              <th className="px-6 py-4">Source</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            <tr>
              <td className="px-6 py-4 font-bold text-gray-900">Identifiers</td>
              <td className="px-6 py-4">
                Phone number, email address, display name
              </td>
              <td className="px-6 py-4">User/Auth Provider</td>
            </tr>
            <tr>
              <td className="px-6 py-4 font-bold text-gray-900">
                Profile Data
              </td>
              <td className="px-6 py-4">Profile photo, city, bio</td>
              <td className="px-6 py-4">User</td>
            </tr>
            <tr>
              <td className="px-6 py-4 font-bold text-gray-900">
                Location Data
              </td>
              <td className="px-6 py-4">
                Precise GPS coordinates (at time of check-in)
              </td>
              <td className="px-6 py-4">Device</td>
            </tr>
            <tr>
              <td className="px-6 py-4 font-bold text-gray-900">
                Activity Data
              </td>
              <td className="px-6 py-4">
                Activities created, joined, attended
              </td>
              <td className="px-6 py-4">Platform</td>
            </tr>
            <tr>
              <td className="px-6 py-4 font-bold text-gray-900">
                Trust Metrics
              </td>
              <td className="px-6 py-4">
                Reliability scores, host/participant ratings, review text
              </td>
              <td className="px-6 py-4">Platform/Other Users</td>
            </tr>
            <tr>
              <td className="px-6 py-4 font-bold text-gray-900">
                Technical Data
              </td>
              <td className="px-6 py-4">
                IP address, browser type, device identifiers, logs
              </td>
              <td className="px-6 py-4">System</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 id="how-we-use">2. How We Use Your Information</h2>
      <p>
        We use your data to facilitate the core intent-first marketplace
        experience.
      </p>
      <h3 className="text-lg font-bold text-gray-900 mt-6 mb-3">
        Purpose Table
      </h3>
      <div className="overflow-x-auto my-6 border border-gray-200 rounded-xl shadow-sm not-prose">
        <table className="w-full text-left text-sm text-gray-600">
          <thead className="bg-gray-50 text-gray-900 font-black uppercase tracking-wider text-[10px] border-b border-gray-200">
            <tr>
              <th className="px-6 py-4">Purpose</th>
              <th className="px-6 py-4">Data Used</th>
              <th className="px-6 py-4">Legal Basis</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            <tr>
              <td className="px-6 py-4 font-bold text-gray-900">
                Authentication
              </td>
              <td className="px-6 py-4">Identifiers, Technical Data</td>
              <td className="px-6 py-4">Contractual Necessity</td>
            </tr>
            <tr>
              <td className="px-6 py-4 font-bold text-gray-900">
                Activity Matching
              </td>
              <td className="px-6 py-4">
                Identifiers, Profile Data, Activity Data
              </td>
              <td className="px-6 py-4">Contractual Necessity</td>
            </tr>
            <tr>
              <td className="px-6 py-4 font-bold text-gray-900">
                Attendance Verification
              </td>
              <td className="px-6 py-4">Location Data (GPS)</td>
              <td className="px-6 py-4">Contractual Necessity / Safety</td>
            </tr>
            <tr>
              <td className="px-6 py-4 font-bold text-gray-900">
                Trust Engine
              </td>
              <td className="px-6 py-4">Trust Metrics, Activity Data</td>
              <td className="px-6 py-4">
                Legitimate Interest (Safety/Reliability)
              </td>
            </tr>
            <tr>
              <td className="px-6 py-4 font-bold text-gray-900">
                Safety & Moderation
              </td>
              <td className="px-6 py-4">All Categories</td>
              <td className="px-6 py-4">
                Legitimate Interest (Platform Integrity)
              </td>
            </tr>
            <tr>
              <td className="px-6 py-4 font-bold text-gray-900">
                Communication
              </td>
              <td className="px-6 py-4">Identifiers</td>
              <td className="px-6 py-4">Contractual Necessity</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 id="third-party">3. Third-Party Service Disclosures</h2>
      <p>
        We use certain third-party services to operate the platform. These
        services may process your data:
      </p>
      <ul>
        <li>
          <strong>Google Auth:</strong> For identity verification and login.
        </li>
        <li>
          <strong>Map/Geocoding Services:</strong> To facilitate activity
          location discovery.
        </li>
        <li>
          <strong>SMS Providers:</strong> To deliver OTP codes for phone
          verification.
        </li>
        <li>
          <strong>Hosting Providers (Neon, Render):</strong> For data storage
          and application execution.
        </li>
        <li>
          <strong>Analytics:</strong> We may use limited analytics to improve
          platform performance.
        </li>
      </ul>

      <h2 id="identity-verification">
        4. Future Identity Verification Consent
      </h2>
      <p>
        If you choose to participate in optional Identity Verification (Tier 2
        Trust), we will request specific consent. By proceeding with that
        feature, you explicitly acknowledge:
      </p>
      <ul>
        <li>I consent to processing identity verification information.</li>
        <li>
          I understand identity verification confirms identity information only.
        </li>
        <li>
          I understand identity verification does not guarantee safety, conduct,
          reliability, or trustworthiness.
        </li>
      </ul>

      <h2 id="your-rights">5. Your Rights</h2>
      <p>
        Depending on your location, you may have rights to access, correct, or
        delete your personal data. You may withdraw consent for location
        tracking at any time via your device settings, though this will prevent
        you from successfully checking into activities.
      </p>

      <h2 id="data-retention">6. Data Retention</h2>
      <p>
        We retain data as long as necessary to provide services and maintain
        platform integrity. Trust metrics and ban history are retained
        indefinitely to protect the community from repeat offenders.
      </p>

      <h2 id="security">7. Security</h2>
      <p>
        We implement industry-standard security measures, including HttpOnly
        cookies and CSRF protection.
      </p>

      <h2 id="contact-us">8. Contact Us</h2>
      <p>
        For privacy-related inquiries, contact{" "}
        <a href="mailto:kushwith03@gmail.com">kushwith03@gmail.com</a>.
      </p>
    </LegalLayout>
  );
}
