import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

const kPrimary = '#0A57CC';

export default function NotificationSettings() {
  const navigation = useNavigation<any>();
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    const load = async () => {
      const saved = await AsyncStorage.getItem('notificationsEnabled');
      if (saved !== null) setEnabled(saved === 'true');
    };
    load();
  }, []);

  const toggleSwitch = async () => {
    const newValue = !enabled;
    setEnabled(newValue);
    await AsyncStorage.setItem('notificationsEnabled', newValue.toString());
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notificações</Text>
        <View style={{ width: 22 }} />
      </View>

      <View style={styles.settingRow}>
        <View>
          <Text style={styles.label}>Ativar notificações</Text>
          <Text style={styles.subText}>
            Você receberá notificações normalmente.
          </Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={toggleSwitch}
          thumbColor={enabled ? '#FFF' : '#f4f3f4'}
          trackColor={{ false: '#ccc', true: kPrimary }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  headerTitle: { fontSize: 17, fontWeight: '600' },
  settingRow: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: { fontWeight: '600', color: '#111' },
  subText: { color: '#666', fontSize: 13, marginTop: 2 },
});
