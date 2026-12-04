// The one source for the policy text: the sign-up dialog and /agreement both show it.
export const POLICY_UPDATED = 'Last updated: 1 May 2026.';

export function UserAgreementText() {
  return (
    <>
      <h3>Purpose of CitiSense</h3>
      <p>CitiSense is a citizen feedback platform for reporting public service concerns, infrastructure issues, sanitation matters, safety observations, transportation problems, and other community concerns that may need review by authorized personnel.</p>
      <h3>Account responsibility</h3>
      <p>You are responsible for the activity made through your account. Use accurate registration details, keep your login credentials private, and notify the platform administrator if you believe your account has been accessed without permission.</p>
      <h3>Acceptable use</h3>
      <p>Submit feedback in good faith and keep discussions factual, respectful, and relevant to civic service delivery. Do not use CitiSense to harass others, impersonate another person, upload malicious content, advertise unrelated services, or disrupt the platform.</p>
      <h3>Feedback accuracy</h3>
      <p>You should provide information that is true to the best of your knowledge. Reports may include descriptions, categories, images, locations, and discussion replies. False, misleading, duplicate, or abusive reports may be limited, reclassified, hidden, or removed.</p>
      <h3>Privacy and safety</h3>
      <p>Do not post sensitive personal information such as government ID numbers, private addresses, phone numbers, medical details, financial details, passwords, or information about minors unless it is necessary and appropriate for the concern being reported.</p>
      <h3>Moderation and administrative action</h3>
      <p>Authorized administrators may review submissions, update statuses, assign categories, moderate discussions, restrict abusive accounts, and remove content that violates this agreement or creates safety, privacy, legal, or operational risks.</p>
      <h3>Platform information</h3>
      <p>Status labels, analytics, counts, and summaries are provided to help citizens and administrators monitor feedback activity. They are not a substitute for official notices, emergency channels, or legally certified government records.</p>
      <h3>Emergency use</h3>
      <p>CitiSense is not an emergency response system. If there is immediate danger, a crime in progress, a medical emergency, fire, disaster, or another urgent threat, contact the appropriate emergency hotline or local authority directly.</p>
      <h3>Changes to this agreement</h3>
      <p>The platform may update this agreement when features, policies, or legal requirements change. Continued use of CitiSense after updates means you accept the revised terms.</p>
    </>
  );
}

export function PrivacyPolicyText() {
  return (
    <>
      <h3>Information we collect</h3>
      <p>CitiSense may collect account details such as email address, username, display name, avatar or profile image, authentication provider, and account setup status. It may also collect feedback posts, categories, descriptions, images, location details you provide, discussion replies, reactions, bookmarks, reports, and related timestamps.</p>
      <h3>How we use information</h3>
      <p>Information is used to create and secure accounts, receive and organize civic feedback, show relevant public discussions, support moderation, route concerns by category, provide status updates, generate platform analytics, and help administrators understand recurring community issues.</p>
      <h3>Public visibility</h3>
      <p>Feedback posts, discussion content, usernames, avatars, public profile details, reaction counts, and status information may be visible to other users. Avoid including private or sensitive personal data in posts, comments, images, or location descriptions.</p>
      <h3>Administrative access</h3>
      <p>Authorized administrators may access feedback details, account identifiers, reports, moderation records, and platform activity needed to operate CitiSense, respond to concerns, investigate abuse, and maintain the integrity of the civic feedback space.</p>
      <h3>Service providers and storage</h3>
      <p>CitiSense uses Supabase for authentication, database, storage, and access control services. Data may be processed through the infrastructure used by the platform to provide login, file upload, database, security, and application functions.</p>
      <h3>Security measures</h3>
      <p>The platform uses authentication controls, database policies, role-based access, and administrative permissions to reduce unauthorized access. No online service can guarantee absolute security, so users should also protect their credentials and avoid posting sensitive information.</p>
      <h3>Data retention</h3>
      <p>Account and feedback data may be retained while your account exists, while a report remains relevant to public service review, or as needed for moderation, audit, security, backup, or legal purposes. Deleted content may persist temporarily in backups or logs.</p>
      <h3>Your choices</h3>
      <p>You may update available profile settings, choose what information to include in feedback, and request help with account or privacy concerns through the platform administrator. Some information may need to be retained if required for security, abuse prevention, or public service documentation.</p>
      <h3>Policy updates</h3>
      <p>This policy may be updated when CitiSense changes features, data practices, service providers, or legal requirements. The updated version will apply once posted in the platform.</p>
    </>
  );
}
