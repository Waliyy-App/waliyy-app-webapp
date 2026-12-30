import React, { useState } from 'react';
import Footer from '../components/landingPage/Footer';
import Navbar from '../components/landingPage/Navbar';
import { sendContactMessage } from '../services/contactService';

const initialValues = { name: '', email: '', message: '' };

const validate = (values) => {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Enter your full name.';
  if (!values.email.trim()) {
    errors.email = 'Enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }
  if (!values.message.trim()) errors.message = 'Enter a message.';
  return errors;
};

const ContactPage = () => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState('idle');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    setStatus('idle');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const validationErrors = validate(values);
    setErrors(validationErrors);
    setStatus('idle');
    if (Object.keys(validationErrors).length) return;

    setSubmitting(true);
    try {
      await sendContactMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
      });
      setStatus('success');
      setValues(initialValues);
    } catch (error) {
      setStatus('error');
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    'mt-2 w-full rounded-md border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-[#6c4ca5] focus:ring-2 focus:ring-[#BA9FFE]/40';

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-[#f8f9fa] pt-8 md:pt-12">
      <Navbar />
      <main className="mx-auto w-11/12 max-w-3xl px-4 py-8 md:py-12">
        <header className="mb-8 text-center md:mb-10">
          <div className="mx-auto mb-4 h-1 w-20 rounded-full bg-[#BA9FFE]" />
          <h1 className="text-3xl font-bold text-[#2D133A] md:text-4xl">
            Contact Us
          </h1>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-gray-600">
            Send a message to the WaliyyApp administration team.
          </p>
        </header>

        <div className="rounded-lg bg-white p-5 shadow-sm md:p-9">
          {status === 'success' ? (
            <div
              className="rounded-md border border-green-200 bg-green-50 p-5 leading-7 text-green-900"
              role="status"
            >
              Thank you for contacting WaliyyApp. Your message has been
              successfully sent to our administration team. We will get back to
              you if a response is required.
            </div>
          ) : (
            <form className="space-y-6" noValidate onSubmit={handleSubmit}>
              <div>
                <label htmlFor="contact-name" className="font-semibold text-gray-800">
                  Full Name
                </label>
                <input
                  autoComplete="name"
                  className={fieldClass}
                  id="contact-name"
                  name="name"
                  onChange={handleChange}
                  value={values.name}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'contact-name-error' : undefined}
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-700" id="contact-name-error">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="contact-email" className="font-semibold text-gray-800">
                  Email Address
                </label>
                <input
                  autoComplete="email"
                  className={fieldClass}
                  id="contact-email"
                  name="email"
                  onChange={handleChange}
                  type="email"
                  value={values.email}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'contact-email-error' : undefined}
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-700" id="contact-email-error">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="contact-message" className="font-semibold text-gray-800">
                  Message
                </label>
                <textarea
                  className={`${fieldClass} min-h-36 resize-y`}
                  id="contact-message"
                  name="message"
                  onChange={handleChange}
                  rows="6"
                  value={values.message}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'contact-message-error' : undefined}
                />
                {errors.message && (
                  <p className="mt-1 text-sm text-red-700" id="contact-message-error">
                    {errors.message}
                  </p>
                )}
              </div>

              {status === 'error' && (
                <p className="rounded-md border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800" role="alert">
                  We couldn&apos;t send your message right now. Please try again.
                </p>
              )}

              <button
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-[#2D133A] px-5 py-3 font-semibold text-white transition hover:bg-[#452052] disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
                disabled={submitting}
                type="submit"
              >
                {submitting && (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                  />
                )}
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ContactPage;