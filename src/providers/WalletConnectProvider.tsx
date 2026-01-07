import React, { ReactNode } from 'react';
import { WalletConnectModal } from '@walletconnect/modal-react-native';

// Get your project ID from https://cloud.walletconnect.com
const WALLETCONNECT_PROJECT_ID = 'YOUR_WALLETCONNECT_PROJECT_ID';

const providerMetadata = {
  name: 'CryptoWallet App',
  description: 'A crypto wallet application',
  url: 'https://your-app-url.com',
  icons: ['https://your-app-url.com/icon.png'],
  redirect: {
    native: 'cryptowallet://',
    universal: 'https://your-app-url.com',
  },
};

interface Props {
  children: ReactNode;
}

export const WalletConnectProvider: React.FC<Props> = ({ children }) => {
  return (
    <>
      {children}
      <WalletConnectModal
        projectId={WALLETCONNECT_PROJECT_ID}
        providerMetadata={providerMetadata}
      />
    </>
  );
};

export { WALLETCONNECT_PROJECT_ID, providerMetadata };
