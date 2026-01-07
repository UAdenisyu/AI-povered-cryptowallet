import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { usePrivy, useEmbeddedWallet } from '@privy-io/expo';

export const HomeScreen: React.FC = () => {
  const { user, logout } = usePrivy();
  const wallet = useEmbeddedWallet();

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
            } catch (error) {
              console.error('Logout error:', error);
            }
          },
        },
      ]
    );
  };

  const handleCreateWallet = async () => {
    try {
      await wallet.create();
      Alert.alert('Success', 'Wallet created successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to create wallet');
      console.error(error);
    }
  };

  const getLinkedAccounts = () => {
    if (!user?.linked_accounts) return [];
    return user.linked_accounts;
  };

  const linkedAccounts = getLinkedAccounts();
  const emailAccount = linkedAccounts.find((acc) => acc.type === 'email');
  const walletAccounts = linkedAccounts.filter((acc) => acc.type === 'wallet');

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Welcome!</Text>
        <Text style={styles.subtitle}>Your CryptoWallet Dashboard</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Account Info</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>User ID:</Text>
          <Text style={styles.value} numberOfLines={1}>
            {user?.id?.slice(0, 20)}...
          </Text>
        </View>
        {emailAccount && (
          <View style={styles.infoRow}>
            <Text style={styles.label}>Email:</Text>
            <Text style={styles.value}>
              {(emailAccount as { address: string }).address}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Wallets</Text>
        {walletAccounts.length > 0 ? (
          walletAccounts.map((walletAcc, index) => (
            <View key={index} style={styles.walletItem}>
              <Text style={styles.walletAddress} numberOfLines={1}>
                {(walletAcc as { address: string }).address}
              </Text>
              <Text style={styles.walletType}>
                {(walletAcc as { wallet_client_type?: string }).wallet_client_type || 'External'}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No wallets connected</Text>
        )}

        {wallet.status === 'not-created' && (
          <TouchableOpacity
            style={styles.createWalletButton}
            onPress={handleCreateWallet}
          >
            <Text style={styles.createWalletText}>Create Embedded Wallet</Text>
          </TouchableOpacity>
        )}

        {wallet.status === 'connecting' && (
          <Text style={styles.emptyText}>Creating wallet...</Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Quick Actions</Text>
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionIcon}>📤</Text>
            <Text style={styles.actionText}>Send</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionIcon}>📥</Text>
            <Text style={styles.actionText}>Receive</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionIcon}>🔄</Text>
            <Text style={styles.actionText}>Swap</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#f8fafc',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
  },
  card: {
    backgroundColor: '#1e293b',
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 16,
    padding: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#f8fafc',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: '#94a3b8',
  },
  value: {
    fontSize: 14,
    color: '#f8fafc',
    flex: 1,
    textAlign: 'right',
    marginLeft: 16,
  },
  walletItem: {
    backgroundColor: '#334155',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  walletAddress: {
    fontSize: 14,
    color: '#f8fafc',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginBottom: 4,
  },
  walletType: {
    fontSize: 12,
    color: '#94a3b8',
    textTransform: 'capitalize',
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    paddingVertical: 16,
  },
  createWalletButton: {
    backgroundColor: '#6366f1',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  createWalletText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    alignItems: 'center',
    padding: 16,
  },
  actionIcon: {
    fontSize: 28,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 14,
    color: '#f8fafc',
  },
  logoutButton: {
    marginHorizontal: 24,
    marginTop: 8,
    marginBottom: 40,
    backgroundColor: '#ef4444',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
