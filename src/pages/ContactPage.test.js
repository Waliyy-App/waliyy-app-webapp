import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ChildSafetyStandards from './ChildSafetyStandards';
import ContactPage from './ContactPage';
import { sendContactMessage } from '../services/contactService';

jest.mock('../context/AuthContext', () => ({
  useAuthContext: () => ({ isLoggedIn: false, logOut: jest.fn() }),
}));

jest.mock('../services/contactService', () => ({
  sendContactMessage: jest.fn(),
}));

const renderPage = (page) =>
  render(<MemoryRouter>{page}</MemoryRouter>);

const fillForm = () => {
  fireEvent.change(screen.getByLabelText('Full Name'), {
    target: { value: '  Amina Visitor  ' },
  });
  fireEvent.change(screen.getByLabelText('Email Address'), {
    target: { value: ' amina@example.com ' },
  });
  fireEvent.change(screen.getByLabelText('Message'), {
    target: { value: '  Please contact me.  ' },
  });
};

describe('public contact and child-safety pages', () => {
  beforeEach(() => {
    sendContactMessage.mockReset();
  });

  test('renders child safety standards publicly with its contact email', () => {
    renderPage(<ChildSafetyStandards />);

    expect(screen.getByRole('heading', { name: 'Child Safety Standards' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '1. Our Commitment' })).toBeInTheDocument();
    expect(
      screen
        .getAllByRole('link', { name: 'admin@waliyyapp.com' })
        .every((link) => link.getAttribute('href') === 'mailto:admin@waliyyapp.com')
    ).toBe(true);
    expect(
      screen
        .getAllByRole('link', { name: 'Contact Us' })
        .every((link) => link.getAttribute('href') === '/contact')
    ).toBe(true);
  });

  test('shows required-field and email validation without making a request', () => {
    renderPage(<ContactPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Send Message' }));

    expect(screen.getByText('Enter your full name.')).toBeInTheDocument();
    expect(screen.getByText('Enter your email address.')).toBeInTheDocument();
    expect(screen.getByText('Enter a message.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: 'Amina' } });
    fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: 'not-an-email' } });
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Hello' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send Message' }));

    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(sendContactMessage).not.toHaveBeenCalled();
  });

  test('sends trimmed JSON fields and only shows success after confirmation', async () => {
    let resolveRequest;
    sendContactMessage.mockImplementation(
      () => new Promise((resolve) => { resolveRequest = resolve; })
    );
    renderPage(<ContactPage />);
    fillForm();
    fireEvent.click(screen.getByRole('button', { name: 'Send Message' }));

    expect(sendContactMessage).toHaveBeenCalledWith({
      name: 'Amina Visitor',
      email: 'amina@example.com',
      message: 'Please contact me.',
    });
    expect(screen.getByRole('button', { name: 'Sending...' })).toBeDisabled();
    expect(screen.queryByText(/successfully sent/)).not.toBeInTheDocument();

    resolveRequest({ accepted: true });
    expect(await screen.findByText(/successfully sent to our administration team/)).toBeInTheDocument();
  });

  test('shows a generic error and allows retry after a failed request', async () => {
    sendContactMessage
      .mockRejectedValueOnce(new Error('private backend detail'))
      .mockResolvedValueOnce({ accepted: true });
    renderPage(<ContactPage />);
    fillForm();
    fireEvent.click(screen.getByRole('button', { name: 'Send Message' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      "We couldn't send your message right now. Please try again."
    );
    expect(screen.queryByText('private backend detail')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Send Message' }));
    await waitFor(() => expect(sendContactMessage).toHaveBeenCalledTimes(2));
    expect(await screen.findByText(/successfully sent to our administration team/)).toBeInTheDocument();
  });
});