import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { usePrivy, useLoginWithEmail, useLoginWithSiwe } from '@privy-io/expo';
import { useWalletConnectModal } from '@walletconnect/modal-react-native';
import { ethers } from 'ethers';

export const LoginScreen: React.FC = () => {
  const { isReady } = usePrivy();
  const { sendCode, loginWithCode, state: emailState } = useLoginWithEmail();
  const { generateSiweMessage, loginWithSiwe, state: siweState } = useLoginWithSiwe();

  // WalletConnect
  const { open, isConnected, provider, address } = useWalletConnectModal();

  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [activeTab, setActiveTab] = useState<'email' | 'wallet'>('email');
  const [walletLoading, setWalletLoading] = useState(false);

  // Handle wallet connection and SIWE flow
  useEffect(() => {
    const handleSiweLogin = async () => {
      if (isConnected && address && provider && walletLoading) {
        try {
          // Create an external wallet object for Privy
          const externalWallet = {
            address,
            chainId: '1', // Ethereum mainnet
            walletClientType: 'walletConnect' as const,
            connectorType: 'wallet_connect' as const,
          };

          // Generate SIWE message from Privy
          const messageResult = await generateSiweMessage({
            wallet: externalWallet,
            from: {
              domain: 'cryptowallet.app',
              uri: 'https://cryptowallet.app',
            },
          });

          // Sign the message with the connected wallet
          const ethersProvider = new ethers.providers.Web3Provider(provider);
          const signer = ethersProvider.getSigner();
          const signature = await signer.signMessage(messageResult);

          // Complete login with Privy using the signature
          await loginWithSiwe({ signature, messageOverride: messageResult });

          Alert.alert('Success', 'Wallet connected successfully!');
        } catch (error) {
          console.error('SIWE login error:', error);
          Alert.alert('Error', 'Failed to sign in with wallet. Please try again.');
        } finally {
          setWalletLoading(false);
        }
      }
    };

    handleSiweLogin();
  }, [isConnected, address, provider, walletLoading]);

  const handleSendCode = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    try {
      await sendCode({ email });
      setCodeSent(true);
      Alert.alert('Success', 'Verification code sent to your email');
    } catch (error) {
      Alert.alert('Error', 'Failed to send verification code');
      console.error(error);
    }
  };

  const handleVerifyCode = async () => {
    if (!code.trim()) {
      Alert.alert('Error', 'Please enter the verification code');
      return;
    }

    try {
      await loginWithCode({ code });
    } catch (error) {
      Alert.alert('Error', 'Invalid verification code');
      console.error(error);
    }
  };

  const handleWalletLogin = async () => {
    setWalletLoading(true);
    try {
      // Open WalletConnect modal
      await open();
      // The useEffect above will handle the SIWE flow once connected
    } catch (error) {
      Alert.alert('Error', 'Failed to open wallet connection');
      console.error(error);
      setWalletLoading(false);
    }
  };

  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  const isEmailLoading = emailState.status === 'sending-code' || emailState.status === 'submitting-code';
  const isSiweLoading =
    siweState.status === 'generating-message' ||
    siweState.status === 'awaiting-signature' ||
    siweState.status === 'submitting-signature';
  const isWalletProcessing = walletLoading || isSiweLoading;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <Text style={styles.title}>CryptoWallet</Text>
        <Text style={styles.subtitle}>Sign in to continue</Text>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'email' && styles.activeTab]}
          onPress={() => setActiveTab('email')}
        >
          <Text style={[styles.tabText, activeTab === 'email' && styles.activeTabText]}>
            Email
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'wallet' && styles.activeTab]}
          onPress={() => setActiveTab('wallet')}
        >
          <Text style={[styles.tabText, activeTab === 'wallet' && styles.activeTabText]}>
            Wallet
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.formContainer}>
        {activeTab === 'email' ? (
          <>
            {!codeSent ? (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#9ca3af"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isEmailLoading}
                />
                <TouchableOpacity
                  style={[styles.button, isEmailLoading && styles.buttonDisabled]}
                  onPress={handleSendCode}
                  disabled={isEmailLoading}
                >
                  {isEmailLoading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.buttonText}>Send Code</Text>
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={styles.infoText}>
                  Enter the code sent to {email}
                </Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter verification code"
                  placeholderTextColor="#9ca3af"
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                  editable={!isEmailLoading}
                />
                <TouchableOpacity
                  style={[styles.button, isEmailLoading && styles.buttonDisabled]}
                  onPress={handleVerifyCode}
                  disabled={isEmailLoading}
                >
                  {isEmailLoading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.buttonText}>Verify Code</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.linkButton}
                  onPress={() => {
                    setCodeSent(false);
                    setCode('');
                  }}
                >
                  <Text style={styles.linkText}>Use different email</Text>
                </TouchableOpacity>
              </>
            )}
          </>
        ) : (
          <>
            <Text style={styles.infoText}>
              Connect your wallet to sign in securely
            </Text>

            {isConnected && address ? (
              <View style={styles.connectedContainer}>
                <Text style={styles.connectedLabel}>Connected:</Text>
                <Text style={styles.connectedAddress} numberOfLines={1}>
                  {address.slice(0, 6)}...{address.slice(-4)}
                </Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={[styles.button, styles.walletButton, isWalletProcessing && styles.buttonDisabled]}
              onPress={handleWalletLogin}
              disabled={isWalletProcessing}
            >
              {isWalletProcessing ? (
                <View style={styles.buttonContent}>
                  <ActivityIndicator color="#fff" size="small" />
                  <Text style={[styles.buttonText, styles.buttonTextWithIcon]}>
                    {isSiweLoading ? 'Signing...' : 'Connecting...'}
                  </Text>
                </View>
              ) : (
                <Text style={styles.buttonText}>
                  {isConnected ? 'Sign Message' : 'Connect Wallet'}
                </Text>
              )}
            </TouchableOpacity>

            <View style={styles.walletInfo}>
              <Text style={styles.walletInfoTitle}>Supported Wallets</Text>
              <Text style={styles.walletInfoText}>
                MetaMask, Rainbow, Trust Wallet, Coinbase Wallet, and 300+ more via WalletConnect
              </Text>
            </View>
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    paddingHorizontal: 24,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginTop: 80,
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 4,
    marginBottom: 32,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: '#6366f1',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#94a3b8',
  },
  activeTabText: {
    color: '#fff',
  },
  formContainer: {
    flex: 1,
  },
  input: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    fontSize: 16,
    color: '#f8fafc',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#334155',
  },
  button: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  walletButton: {
    backgroundColor: '#8b5cf6',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonTextWithIcon: {
    marginLeft: 8,
  },
  infoText: {
    color: '#94a3b8',
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  linkButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  linkText: {
    color: '#6366f1',
    fontSize: 14,
  },
  connectedContainer: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#22c55e',
  },
  connectedLabel: {
    color: '#22c55e',
    fontSize: 14,
    fontWeight: '600',
  },
  connectedAddress: {
    color: '#f8fafc',
    fontSize: 14,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  walletInfo: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  walletInfoTitle: {
    color: '#f8fafc',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  walletInfoText: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 18,
  },
});
