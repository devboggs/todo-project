import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { DEFAULT_SETTINGS, StoreProvider, useStore } from './src/store';
import { HomeScreen } from './src/screens/HomeScreen';
import { ListScreen } from './src/screens/ListScreen';
import { TaskDetailScreen } from './src/screens/TaskDetailScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { ImportScreen } from './src/screens/ImportScreen';
import { getPalette } from './src/theme';
import type { Route } from './src/types';

function Root() {
  const { data, ready } = useStore();
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const dark = (data.settings ?? DEFAULT_SETTINGS).darkMode;
  const pal = getPalette(dark);

  if (!ready) {
    return <View style={[s.center, { backgroundColor: pal.bg }]}><ActivityIndicator /></View>;
  }

  return (
    <SafeAreaView style={[s.root, { backgroundColor: pal.bg }]}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      {route.name === 'home' && <HomeScreen go={setRoute} />}
      {route.name === 'list' && <ListScreen smart={route.smart} listId={route.listId} go={setRoute} />}
      {route.name === 'task' && <TaskDetailScreen taskId={route.taskId} from={route.from} go={setRoute} />}
      {route.name === 'settings' && <SettingsScreen go={setRoute} />}
      {route.name === 'import' && <ImportScreen go={setRoute} />}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider><Root /></StoreProvider>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
