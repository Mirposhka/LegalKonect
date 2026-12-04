import React from 'react';
import { render, screen } from '@testing-library/react';
import GoogleSignInButton from './GoogleSignInButton';

jest.mock('axios', () => ({ __esModule: true, default: {} }));
jest.mock('@react-oauth/google', () => ({ useGoogleLogin: jest.fn() }));

test('keeps the Google button visible and reports missing OAuth configuration', () => {
  const previousClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
  delete process.env.REACT_APP_GOOGLE_CLIENT_ID;

  try {
    const onError = jest.fn();
    render(<GoogleSignInButton onSuccess={jest.fn()} onError={onError} />);
    const button = screen.getByRole('button', { name: /continue with google/i });

    expect(button).toBeEnabled();
    button.click();
    expect(onError).toHaveBeenCalledWith(
      'Google sign-in requires REACT_APP_GOOGLE_CLIENT_ID in frontend/.env.'
    );
  } finally {
    if (previousClientId === undefined) {
      delete process.env.REACT_APP_GOOGLE_CLIENT_ID;
    } else {
      process.env.REACT_APP_GOOGLE_CLIENT_ID = previousClientId;
    }
  }
});
