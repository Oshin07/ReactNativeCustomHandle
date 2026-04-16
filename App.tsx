import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  NativeModules,
  AppState,

} from 'react-native';
import CleverTap from 'clevertap-react-native';

const { LaunchNotificationModule } = NativeModules as {
  LaunchNotificationModule?: {
    getPayload?: () => Promise<Record<string, unknown> | null>;
    clearPayload?: () => void;
  };
};

const COUNTRY_CODES = [
  '+1',
  '+44',
  '+61',
  '+65',
  '+91',
  '+971',
];

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    padding: 16,
    flexGrow: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 10,
    fontSize: 14,
    color: '#000',
  },
  codeRow: {
    marginVertical: 12,
  },
  codeRowContent: {
    paddingRight: 16,
  },
  codeChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    marginRight: 8,
  },
  codeChipSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  codeChipText: {
    fontSize: 12,
    color: '#333',
  },
  codeChipTextSelected: {
    color: '#fff',
  },
  previewBox: {
    backgroundColor: '#e8f4f8',
    borderRadius: 6,
    padding: 10,
    marginTop: 12,
  },
  previewLabel: {
    fontSize: 12,
    color: '#555',
    marginBottom: 4,
  },
  previewValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    borderRadius: 6,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginBottom: 8,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  statusText: {
    fontSize: 14,
    color: '#333',
  },
  payloadSource: {
    fontSize: 12,
    fontWeight: '600',
    color: '#555',
    marginBottom: 8,
  },
  payloadText: {
    fontSize: 11,
    color: '#333',
    fontFamily: 'monospace',
  },
  emptyText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  logText: {
    fontSize: 11,
    color: '#555',
    marginBottom: 4,
  },
});

const App = () => {
  const [identity, setIdentity] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [countryCode, setCountryCode] = useState<string>('+91');
  const [name, setName] = useState<string>('Oshin');
  const [pushPermissionStatus, setPushPermissionStatus] = useState<string>('Waiting...');
  const [logs, setLogs] = useState<string[]>([]);
  const [payloadData, setPayloadData] = useState<Record<string, unknown> | null>(null);
  const [payloadSource, setPayloadSource] = useState<string>('');
  const [lastPayloadId, setLastPayloadId] = useState<string>('');

  const fullPhone = useMemo(() => {
    const cleaned = phone.replace(/[^\d]/g, '');
    return `${countryCode}${cleaned}`;
  }, [countryCode, phone]);

  const addLog = (message: string) => {
    setLogs((prev: string[]) => [
      `${new Date().toLocaleTimeString()} - ${message}`,
      ...prev,
    ]);
  };

  const handlePayload = (source: string, payload: Record<string, unknown>) => {
    setPayloadSource(source);
    setPayloadData(payload);
    addLog(` ${source} received`);
    console.log(` ${source}:`, payload);
  };

  useEffect(() => {
    const readKilledStatePayload = async () => {
      try {
        const payload = await LaunchNotificationModule?.getPayload?.();
        if (payload) {
          console.log(' FULL KILLED PAYLOAD >>>>>>>>>>>>>>>>>>>>>>>');
          console.log(JSON.stringify(payload, null, 2));
          console.log('<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<');

          handlePayload('KILLED STATE PAYLOAD', payload);
        }
      } catch (e: unknown) {
        const errorMessage =
          e instanceof Error ? e.message : JSON.stringify(e);
        addLog(`Launch payload error: ${errorMessage}`);
        console.log('Launch payload error:', e);
      }
    };

    //  ADDED (iOS fallback)
    const readIOSPayload = async () => {
      if (Platform.OS !== 'ios') return;

      try {
        const payload = await LaunchNotificationModule?.getPayload?.();
        if (payload) {
          console.log(`IOS_PAYLOAD_FALLBACK::: ${JSON.stringify(payload)}`);
          handlePayload('IOS FALLBACK PAYLOAD', payload);
        }
      } catch (e: unknown) {
        const errorMessage =
          e instanceof Error ? e.message : JSON.stringify(e);
        console.log(`IOS_PAYLOAD_ERROR::: ${errorMessage}`);
      }
    };
     //  foreground iOS tap fallback
    //const iosForegroundPoller =
     // Platform.OS === 'ios'
      //  ? setInterval(() => {
      //      readIOSPayload();
      //    }, 700)
       // : null;
       const iosForegroundPoller =
  Platform.OS === 'ios'
    ? setInterval(async () => {
        const payload = await LaunchNotificationModule?.getPayload?.();

        if (payload) {
          const payloadId =
            String(payload?.wzrk_id || payload?.["wzrk_id"] || JSON.stringify(payload));

          if (payloadId !== lastPayloadId) {
            setLastPayloadId(payloadId);
            handlePayload('IOS PAYLOAD', payload);
            LaunchNotificationModule?.clearPayload?.();
          }
        }
      }, 700)
    : null;

    // ✅ background -> foreground iOS tap fallback
    const appStateSub = AppState.addEventListener('change', (state) => {
      if (Platform.OS === 'ios' && state === 'active') {
        readIOSPayload();
      }
    });
    CleverTap.setDebugLevel(3);
    CleverTap.initializeInbox();

    CleverTap.createNotificationChannel(
      'general',
      'General Notifications',
      'General notifications',
      3,
      true
    );

    if (Platform.OS === 'ios') {
      CleverTap.registerForPush();
    }

    const timer = setTimeout(() => {
      CleverTap.promptForPushPermission(true);
    }, 1500);

    const pushPermissionListener: any = CleverTap.addListener(
      CleverTap.CleverTapPushPermissionResponseReceived,
      (event: { accepted?: boolean }) => {
        const accepted = !!event?.accepted;
        const status = accepted ? 'Granted' : 'Denied';
        setPushPermissionStatus(status);
        addLog(`Push permission ${status}`);
      }
    );

    const pushClickListener: any = CleverTap.addListener(
      CleverTap.CleverTapPushNotificationClicked,
      (event: Record<string, unknown>) => {
        console.log('🔥 FULL CLICK PAYLOAD >>>>>>>>>>>>>>>>>>>>>>>');
        console.log(JSON.stringify(event, null, 2));
        console.log('<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<');

        handlePayload('CLICK PAYLOAD', event);
      }
    );

    // existing
    readKilledStatePayload();

    // ✅ added
    readIOSPayload();

    return () => {
      clearTimeout(timer);
      pushPermissionListener?.remove?.();
      pushClickListener?.remove?.();
    };
  }, []);

  const validateForm = () => {
    const trimmedIdentity = identity.trim();
    const trimmedEmail = email.trim();
    const cleanedPhone = phone.replace(/[^\d]/g, '');

    if (!trimmedIdentity) {
      Alert.alert('Validation', 'Please enter Identity');
      return false;
    }

    if (!trimmedEmail) {
      Alert.alert('Validation', 'Please enter Email');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      Alert.alert('Validation', 'Please enter a valid Email');
      return false;
    }

    if (!cleanedPhone) {
      Alert.alert('Validation', 'Please enter Phone Number');
      return false;
    }

    return true;
  };

  const onSubmitUserLogin = () => {
    if (!validateForm()) return;

    const profile = {
      Name: name.trim() || 'User',
      Identity: identity.trim(),
      Email: email.trim(),
      Phone: fullPhone,
    };

    CleverTap.onUserLogin(profile);

    CleverTap.recordEvent('User Logged In', {
      identity: identity.trim(),
      email: email.trim(),
    });

    addLog(`onUserLogin called for ${identity.trim()}`);
    Alert.alert('Success', 'onUserLogin called successfully');
  };

  const pushProfile = () => {
    CleverTap.profileSet({
      Plan: 'Premium',
      LoggedIn: true,
    });

    addLog('Profile updated');
    Alert.alert('Profile Updated');
  };

  const recordEvent = () => {
    CleverTap.recordEvent('Test Event', {
      source: 'app',
      time: new Date().toISOString(),
    });

    addLog('Test Event recorded');
    Alert.alert('Event Recorded');
  };

  const openInbox = () => {
    CleverTap.showInbox({});
    addLog('Inbox opened');
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>CleverTap Demo</Text>
        <Text style={styles.subtitle}>Show Payload In UI After Click</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>User Details</Text>

          <Text style={styles.label}>Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Enter name"
            style={styles.input}
            placeholderTextColor="#8c8c8c"
          />

          <Text style={styles.label}>Identity</Text>
          <TextInput
            value={identity}
            onChangeText={setIdentity}
            placeholder="Enter unique identity"
            style={styles.input}
            autoCapitalize="none"
            placeholderTextColor="#8c8c8c"
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Enter email"
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor="#8c8c8c"
          />

          <Text style={styles.label}>Country Code</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.codeRow} contentContainerStyle={styles.codeRowContent}>
            {COUNTRY_CODES.map((code) => {
              const selected = countryCode === code;
              return (
                <TouchableOpacity
                  key={code}
                  style={[styles.codeChip, selected && styles.codeChipSelected]}
                  onPress={() => setCountryCode(code)}
                >
                  <Text style={[styles.codeChipText, selected && styles.codeChipTextSelected]}>
                    {code}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="Enter phone number"
            style={styles.input}
            keyboardType="phone-pad"
            placeholderTextColor="#8c8c8c"
          />

          <View style={styles.previewBox}>
            <Text style={styles.previewLabel}>Phone sent to CleverTap:</Text>
            <Text style={styles.previewValue}>{fullPhone || '-'}</Text>
          </View>

          <TouchableOpacity style={styles.primaryButton} onPress={onSubmitUserLogin}>
            <Text style={styles.primaryButtonText}>Submit & Call onUserLogin</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Actions</Text>

          <TouchableOpacity style={styles.secondaryButton} onPress={pushProfile}>
            <Text style={styles.secondaryButtonText}>Update Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton} onPress={recordEvent}>
            <Text style={styles.secondaryButtonText}>Record Event</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton} onPress={openInbox}>
            <Text style={styles.secondaryButtonText}>Open Inbox</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Push Permission</Text>
          <Text style={styles.statusText}>{pushPermissionStatus}</Text>
        </View>

        {payloadData && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Payload Received</Text>
            <Text style={styles.payloadSource}>Source: {payloadSource}</Text>
            <Text style={styles.payloadText}>
              {JSON.stringify(payloadData, null, 2)}
            </Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Logs</Text>
          {logs.length === 0 ? (
            <Text style={styles.emptyText}>No logs yet</Text>
          ) : (
            logs.map((item, index) => (
              <Text key={`${item}-${index}`} style={styles.logText}>
                • {item}
              </Text>
            ))
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default App;

