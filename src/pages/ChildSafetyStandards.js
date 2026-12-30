import React from 'react';
import { Link } from 'react-router-dom';
import Footer from '../components/landingPage/Footer';
import Navbar from '../components/landingPage/Navbar';

const sections = [
  {
    title: 'Our Commitment',
    content: (
      <p>
        WaliyyApp has a zero-tolerance approach to child sexual abuse and
        exploitation (CSAE). Grooming, the exploitation of children, and child
        sexual abuse material (CSAM) have no place on our platform.
      </p>
    ),
  },
  {
    title: 'Protection of Minors',
    content: (
      <p>
        WaliyyApp is intended only for adults aged 18 and above. Minors are not
        permitted to register for or use the platform.
      </p>
    ),
  },
  {
    title: 'Prohibited Conduct',
    content: (
      <>
        <p>The following conduct is prohibited on WaliyyApp:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>Child sexual abuse and exploitation.</li>
          <li>Grooming or attempts to exploit minors.</li>
          <li>Creating, uploading, sharing, or distributing CSAM.</li>
          <li>Sexual solicitation involving minors.</li>
          <li>Any other conduct prohibited by applicable child-safety laws.</li>
        </ul>
      </>
    ),
  },
  {
    title: 'Reporting Child Safety Concerns',
    content: (
      <p>
        Users can report suspected child-safety violations through the reporting
        functionality within the WaliyyApp Android application. Concerns can
        also be sent to{' '}
        <a
          className="font-semibold text-[#6c4ca5] underline underline-offset-2"
          href="mailto:admin@waliyyapp.com"
        >
          admin@waliyyapp.com
        </a>
        .
      </p>
    ),
  },
  {
    title: 'Investigation and Enforcement',
    content: (
      <p>
        WaliyyApp reviews safety reports and may remove content, restrict
        accounts, or permanently suspend accounts where appropriate.
      </p>
    ),
  },
  {
    title: 'Cooperation with Authorities',
    content: (
      <p>
        WaliyyApp is committed to complying with applicable child-safety laws
        and cooperating with relevant authorities where legally required.
      </p>
    ),
  },
  {
    title: 'Contact Information',
    content: (
      <p>
        WaliyyApp Child Safety Contact:{' '}
        <a
          className="font-semibold text-[#6c4ca5] underline underline-offset-2"
          href="mailto:admin@waliyyapp.com"
        >
          admin@waliyyapp.com
        </a>
        .
      </p>
    ),
  },
];

const ChildSafetyStandards = () => (
  <div className="min-h-screen bg-gradient-to-b from-white to-[#f8f9fa] pt-8 md:pt-12">
    <Navbar />
    <main className="mx-auto w-11/12 max-w-4xl px-4 py-8 md:py-12">
      <header className="mb-8 text-center md:mb-12">
        <div className="mx-auto mb-4 h-1 w-20 rounded-full bg-[#BA9FFE]" />
        <h1 className="text-3xl font-bold text-[#2D133A] md:text-4xl">
          Child Safety Standards
        </h1>
        <p className="mx-auto mt-4 max-w-2xl leading-7 text-gray-600">
          WaliyyApp is committed to protecting children and maintaining a
          platform for adults aged 18 and above.
        </p>
      </header>

      <div className="space-y-8 rounded-lg bg-white p-5 shadow-sm md:p-9">
        {sections.map(({ title, content }, index) => (
          <section
            key={title}
            aria-labelledby={`child-safety-section-${index + 1}`}
            className="border-l-2 border-[#BA9FFE] pl-4 md:pl-6"
          >
            <h2
              id={`child-safety-section-${index + 1}`}
              className="mb-3 text-xl font-bold text-[#2D133A] md:text-2xl"
            >
              {index + 1}. {title}
            </h2>
            <div className="space-y-3 leading-7 text-gray-700">{content}</div>
          </section>
        ))}
      </div>

      <p className="py-8 text-center text-sm text-gray-600">
        Need to reach our team for another reason?{' '}
        <Link
          to="/contact"
          className="font-semibold text-[#6c4ca5] underline underline-offset-2"
        >
          Contact Us
        </Link>
        .
      </p>
    </main>
    <Footer />
  </div>
);

export default ChildSafetyStandards;