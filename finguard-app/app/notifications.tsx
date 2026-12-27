import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card } from '../src/components/Card';
import { ResponsiveContainer, useResponsive } from '../src/components/ResponsiveContainer';
import { StateView } from '../src/components/StateView';
import { useFinance } from '../src/context/FinanceContext';
import { useTheme } from '../src/context/ThemeContext';
import { formatShortDate } from '../src/utils/formatters';

export default function NotificationsScreen() {
  const { theme } = useTheme();
  const { notifications, markNotificationRead } = useFinance();
  const { horizontalPadding } = useResponsive();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={[styles.content, { paddingHorizontal: horizontalPadding }]}
    >
      <ResponsiveContainer>
      {notifications.length === 0 ? (
        <Card>
          <StateView type="empty" title="All caught up" message="No notifications yet." />
        </Card>
      ) : (
        notifications.map((n) => (
          <Pressable key={n.id} onPress={() => markNotificationRead(n.id)}>
            <Card
              style={[
                styles.card,
                !n.is_read && { borderColor: theme.colors.primary, borderWidth: 1.5 },
              ]}
            >
              <View style={styles.row}>
                <Text style={[styles.typeBadge, { color: theme.colors.primary }]}>
                  {n.type.toUpperCase()}
                </Text>
                <Text style={{ color: theme.colors.textMuted, fontSize: 11 }}>
                  {formatShortDate(n.created_at)}
                </Text>
              </View>
              <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{n.title}</Text>
              <Text style={[styles.msg, { color: theme.colors.textSecondary }]}>{n.message}</Text>
            </Card>
          </Pressable>
        ))
      )}
      </ResponsiveContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingTop: 16, paddingBottom: 32 },
  card: { marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  typeBadge: { fontSize: 10, fontWeight: '800' },
  title: { fontSize: 15, fontWeight: '700', marginBottom: 3 },
  msg: { fontSize: 13, lineHeight: 18 },
});
