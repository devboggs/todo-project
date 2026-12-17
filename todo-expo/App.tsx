import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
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

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message ?? 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={s.errRoot}>
          <Text style={s.errTitle}>Something went wrong</Text>
          <Text style={s.errMsg}>{this.state.message}</Text>
          <Pressable style={s.errBtn} onPress={() => this.setState({ hasError: false, message: '' })}>
            <Text style={s.errBtnTxt}>Try again</Text>
          </Pressable>
        </SafeAreaView>
      );
    }
    return this.props.children;
  }
}

function Root() {
  const { data, ready } = useStore();
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const dark = (data.settings ?? DEFAULT_SETTINGS).darkMode;
  const pal = getPalette(dark);

  if (!ready) {
    return <View style={[s.center, { backgroundColor: pal.bg }]}><ActivityIndicator /></View>;
  }

  if (isWide) {
    const centerList =
      route.name === 'list'
        ? { smart: route.smart, listId: route.listId }
        : route.name === 'task'
          ? route.from
          : { smart: 'myday' as const };

    return (
      <SafeAreaView style={[s.root, { backgroundColor: pal.bg }]}>
        <StatusBar style="light" />
        <View style={s.wideRow}>
          <View style={[s.sidebar, { borderRightColor: pal.border }]}>
            <HomeScreen go={setRoute} />
          </View>
          <View style={s.centerPane}>
            {route.name === 'settings' ? (
              <SettingsScreen go={setRoute} />
            ) : route.name === 'import' ? (
              <ImportScreen go={setRoute} />
            ) : (
              <ListScreen smart={centerList.smart} listId={centerList.listId} go={setRoute} />
            )}
          </View>
          {route.name === 'task' && (
            <View style={[s.detailPane, { borderLeftColor: pal.border }]}>
              <TaskDetailScreen taskId={route.taskId} from={route.from} go={setRoute} />
            </View>
          )}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[s.root, { backgroundColor: pal.bg }]}>
      <StatusBar style="light" />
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
    <ErrorBoundary>
      <SafeAreaProvider>
        <StoreProvider><Root /></StoreProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  wideRow: { flex: 1, flexDirection: 'row' },
  sidebar: { width: 300, borderRightWidth: 1 },
  centerPane: { flex: 1 },
  detailPane: { width: 360, borderLeftWidth: 1 },
  errRoot: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#f3f2f1' },
  errTitle: { fontSize: 20, fontWeight: '700', color: '#111', marginBottom: 8 },
  errMsg: { fontSize: 14, color: '#555', textAlign: 'center', marginBottom: 20 },
  errBtn: { backgroundColor: '#2564cf', borderRadius: 10, paddingHorizontal: 20, paddingVertical: 11 },
  errBtnTxt: { color: '#fff', fontSize: 15, fontWeight: '600' },
});
