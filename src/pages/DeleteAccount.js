import React from 'react';
import Navbar from '../components/landingPage/Navbar';
import Footer from '../components/landingPage/Footer';
import { Link } from 'react-router-dom';

const DeleteAccount = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b pt-12 from-white to-[#f8f9fa]">
      <Navbar />

      <div className="w-11/12 max-w-4xl mx-auto px-4 py-8 md:py-12">
        {/* Page Header */}
        <div className="text-center mb-8 md:mb-12">
          <div className="mb-4">
            <div className="w-20 h-1 bg-gradient-to-r from-purple-500 to-indigo-600 mx-auto rounded-full mb-4"></div>
            <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-indigo-700">
              Delete Your WaliyyApp Account
            </h1>
          </div>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Last Updated: December 26, 2026
          </p>
        </div>

        {/* Content Section */}
        <div className="bg-white rounded-2xl shadow-lg p-5 md:p-8 mb-12">
          <div className="prose prose-lg max-w-none">
            <div className="bg-indigo-50 border-l-4 border-indigo-500 p-4 rounded mb-8">
              <p className="italic text-gray-700 m-0">
                WaliyyApp respects your right to control your personal data. This page explains how to request
                deletion of your account and associated data, in line with the Nigeria Data Protection Act
                (NDPA) 2023 and NDPR by NITDA, and our{' '}
                <Link to="/privacy" className="text-indigo-600 underline">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>

            <div className="space-y-10">
              <div className="border-l-2 border-purple-100 pl-4 md:pl-6">
                <h2 className="text-xl md:text-2xl font-bold text-indigo-800 mb-3">
                  1. How to delete your account
                </h2>
                <p className="mb-3">Choose either of the following methods:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    <strong>In the WaliyyApp mobile app:</strong> open <strong>Settings</strong>, go to the{' '}
                    <strong>Danger Zone</strong> section, and tap <strong>Delete My Account</strong>. Confirm the
                    prompt to permanently delete your account.
                  </li>
                  <li>
                    <strong>On the WaliyyApp website:</strong> sign in, open <strong>Settings</strong>, and select{' '}
                    <strong>Delete Account</strong>.
                  </li>
                  <li>
                    <strong>By email (if you cannot sign in):</strong> send a request to{' '}
                    <a href="mailto:admin@waliyyapp.com" className="text-indigo-600 underline">
                      admin@waliyyapp.com
                    </a>{' '}
                    with the subject <strong>&ldquo;WaliyyApp Account Deletion Request&rdquo;</strong>, stating the
                    email address and phone number linked to your account. We will verify ownership before
                    processing the request.
                  </li>
                </ul>
                <p className="mt-3">
                  You will receive a confirmation email once your account deletion is processed.
                </p>
              </div>

              <div className="border-l-2 border-purple-100 pl-4 md:pl-6">
                <h2 className="text-xl md:text-2xl font-bold text-indigo-800 mb-3">
                  2. Data that is deleted or made inaccessible
                </h2>
                <p className="mb-3">
                  When you delete your account, the following data is deleted or disabled from active use:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Your parent account details (name, email address, phone number, gender, and password).</li>
                  <li>Child/matchmaking profiles, preferences, about sections, and profile details.</li>
                  <li>Likes, matches, notifications, and other app activity associated with your account.</li>
                  <li>Your ability to sign in or be discovered by other users is disabled immediately.</li>
                </ul>
              </div>

              <div className="border-l-2 border-purple-100 pl-4 md:pl-6">
                <h2 className="text-xl md:text-2xl font-bold text-indigo-800 mb-3">
                  3. Data that may be kept and retention period
                </h2>
                <p className="mb-3">
                  To comply with legal, accounting, security, and fraud-prevention obligations, we may retain
                  limited records after your account is deleted:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>
                    Payment and subscription transaction records required for accounting, tax, or dispute
                    resolution (no card details are stored by WaliyyApp; payments are handled by our payment
                    providers).
                  </li>
                  <li>
                    Minimal security, access, and support logs needed to protect the platform and investigate
                    abuse.
                  </li>
                  <li>
                    Copies in routine backups until those backups expire in the normal course of operation.
                  </li>
                </ul>
                <p className="mt-3">
                  <strong>Retention period:</strong> we do not apply any additional fixed retention period to
                  deleted personal data beyond what is necessary for the purposes above or required by applicable
                  law. Retained records are kept only for the applicable statutory or operational period and are
                  then securely deleted or anonymized. We do not sell or rent your personal data.
                </p>
              </div>

              <div className="border-l-2 border-purple-100 pl-4 md:pl-6">
                <h2 className="text-xl md:text-2xl font-bold text-indigo-800 mb-3">
                  4. Delete specific data without deleting your account
                </h2>
                <p>
                  On the WaliyyApp website, you can remove a child profile without deleting your account by
                  opening <strong>Settings</strong> and selecting <strong>Delete Current Child</strong>. For other
                  data-access or deletion requests, contact us using the details below.
                </p>
              </div>

              <div className="border-l-2 border-purple-100 pl-4 md:pl-6">
                <h2 className="text-xl md:text-2xl font-bold text-indigo-800 mb-3">
                  5. Contact us
                </h2>
                <p>
                  For questions about account deletion or your data protection rights, email{' '}
                  <a href="mailto:admin@waliyyapp.com" className="text-indigo-600 underline">
                    admin@waliyyapp.com
                  </a>{' '}
                  or{' '}
                  <a href="mailto:waliyyapp@gmail.com" className="text-indigo-600 underline">
                    waliyyapp@gmail.com
                  </a>
                  .
                  <br />
                  📍 WaliyyApp Counseling, Ibadan, Nigeria.
                  <br />
                  You may also contact the Nigeria Data Protection Commission (NDPC) with any concerns.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-6 mt-10">
                <Link
                  to="/privacy"
                  className="font-semibold text-indigo-700 hover:text-purple-700 transition-colors duration-200"
                >
                  View Privacy Policy
                </Link>
                <Link
                  to="/terms"
                  className="font-semibold text-indigo-700 hover:text-purple-700 transition-colors duration-200"
                >
                  View Terms of Service
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default DeleteAccount;
