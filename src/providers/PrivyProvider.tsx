import React, { ReactNode } from 'react';
import { PrivyProvider as PrivyProviderBase } from '@privy-io/expo';

// Replace with your Privy App ID from https://console.privy.io
const PRIVY_APP_ID = 'YOUR_PRIVY_APP_ID';

interface Props {
  children: ReactNode;
}

export const PrivyProvider: React.FC<Props> = ({ children }) => {
  return (
    <PrivyProviderBase
      appId={PRIVY_APP_ID}
      clientId="YOUR_PRIVY_CLIENT_ID"
    >
      {children}
    </PrivyProviderBase>
  );
};
