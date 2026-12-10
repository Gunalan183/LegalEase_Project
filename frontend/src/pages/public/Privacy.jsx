const Privacy = () => (
  <div className="min-h-screen bg-gray-50 py-12">
    <div className="max-w-3xl mx-auto px-4 card">
      <h1 className="text-3xl font-bold text-navy-900 mb-4">Privacy Policy</h1>
      <p className="text-gray-600 mb-4">
        We collect account details (name, email, phone, role) to authenticate you and operate LegalEase. OTP emails are
        sent only to complete login or registration. Case files and documents you upload are treated as confidential
        and shown only to you, assigned lawyers, and platform administrators.
      </p>
      <p className="text-gray-600 mb-4">
        Authentication tokens are stored in your browser. We do not sell personal data. You may request account
        deactivation by contacting support.
      </p>
      <p className="text-gray-600">This policy is written for the LegalEase academic project demonstration.</p>
    </div>
  </div>
);

export default Privacy;
