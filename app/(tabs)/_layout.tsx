import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../../src/theme/colors';

function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  return (
    <View
      style={[styles.tabIcon, focused && styles.tabIconActive]}
      accessibilityLabel={name}
    />
  );
}

function TabLabel({ label, focused }: { label: string; focused: boolean }) {
  return (
    <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingBottom: 8,
          paddingTop: 8,
          height: 64,
        },
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} />,
          tabBarLabel: ({ focused }) => <TabLabel label="Home" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="receipts"
        options={{
          title: 'Receipts',
          tabBarIcon: ({ focused }) => <TabIcon name="receipts" focused={focused} />,
          tabBarLabel: ({ focused }) => <TabLabel label="Receipts" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Add',
          tabBarIcon: ({ focused }) => <TabIcon name="add" focused={focused} />,
          tabBarLabel: ({ focused }) => <TabLabel label="Add" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: 'Analytics',
          tabBarIcon: ({ focused }) => <TabIcon name="analytics" focused={focused} />,
          tabBarLabel: ({ focused }) => <TabLabel label="Analytics" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused }) => <TabIcon name="profile" focused={focused} />,
          tabBarLabel: ({ focused }) => <TabLabel label="Profile" focused={focused} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIcon: {
    width: 22, height: 22, borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  tabIconActive: { backgroundColor: colors.text },
  tabLabel: { fontSize: 10, fontWeight: '500', color: colors.textMuted, marginTop: 2 },
  tabLabelActive: { color: colors.text },
});
