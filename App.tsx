import React from 'react';
import { Alert } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as Sentry from '@sentry/react-native';
import i18n from './src/i18n';
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
  Theme,
} from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import HomeScreen from './src/screens/HomeScreen';
import CreateHabitScreen from './src/screens/CreateHabitScreen';
import HabitDetailScreen from './src/screens/HabitDetailScreen';
import LegalScreen from './src/screens/LegalScreen';
import ProgressScreen from './src/screens/ProgressScreen';
import { TabBar } from './src/components/TabBar';
import { fontAssets, applyFontFallback } from './src/theme/typography';
import { habitService } from './src/services/habitService';
import { notificationService } from './src/services/notificationService';
import { settingsService, SETTING_KEYS } from './src/services/settingsService';
import { useThemeColors, useIsDark } from './src/theme/useTheme';
import { SplashOverlay } from './src/components/SplashOverlay';
import { OnboardingOverlay } from './src/components/OnboardingOverlay';
import { RootStackParamList, TabParamList } from './src/navigation/types';

// Sentry: solo se inicializa si hay DSN en env (.env: EXPO_PUBLIC_SENTRY_DSN=...).
// Sin DSN, todo el código de Sentry es no-op — cero overhead en dev.
const SENTRY_DSN = process.env.EXPO_PUBLIC_SENTRY_DSN;
if (SENTRY_DSN) {
  Sentry.init({
    dsn: SENTRY_DSN,
    debug: __DEV__,
    // En dev: traces 0% para no llenar la cuota.
    // En producción: 10% (suficiente para diagnosticar, free-tier friendly).
    tracesSampleRate: __DEV__ ? 0 : 0.1,
    // Captura console.error como breadcrumb sin enviarlos como evento.
    integrations: [],
  });
}

// Evita que Expo oculte el splash nativo automáticamente.
// Lo escondemos manualmente cuando React monta nuestro overlay JS,
// así no hay un parpadeo blanco entre splash nativo → overlay animado.
SplashScreen.preventAutoHideAsync().catch(() => {});

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

// Pestañas Hoy · Progreso con la TabBar flotante (C6). Cada pantalla dibuja
// su propia cabecera y añade layout.contentBottomPad para no quedar debajo.
function Tabs() {
  const colors = useThemeColors();
  return (
    <Tab.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tab.Screen name="Today" component={HomeScreen} />
      <Tab.Screen name="Progress" component={ProgressScreen} />
    </Tab.Navigator>
  );
}

// DEV ONLY: fuerza el onboarding en cada arranque para previsualizar su diseño.
// Gateado por __DEV__ → en producción SIEMPRE respeta el flag "ya visto".
// Ponlo en false cuando termines de iterar el diseño del onboarding.
const FORCE_ONBOARDING = true;

const rescheduleReminders = async () => {
  try {
    // Limpia identifiers huérfanos del sistema (migraciones, recordatorios borrados
    // mientras la app estaba cerrada, etc.) — luego reprogramamos todo desde DB.
    await notificationService.cancelAll();
    const reminders = await habitService.getAllReminders();
    for (const r of reminders) {
      await notificationService.scheduleReminder(r.id, r.name, r.hour, r.minute);
    }
    await notificationService.dumpScheduled('startup');
  } catch (error) {
    console.error('Error rescheduling reminders:', error);
  }
};

function App() {
  const colors = useThemeColors();
  const isDark = useIsDark();
  const [splashDone, setSplashDone] = React.useState(false);
  // Controla el render del overlay. Se decide UNA vez al cargar el flag y se
  // apaga al descartar; así un overlay ya cerrado nunca queda montado invisible
  // capturando toques. FORCE_ONBOARDING solo afecta la decisión inicial.
  const [showOnboarding, setShowOnboarding] = React.useState(false);
  // Fraunces + Inter. Si fallan, se usan las del sistema y la app no se bloquea.
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const fontsReady = fontsLoaded || !!fontError;
  const fallbackApplied = React.useRef(false);
  if (fontError && !fallbackApplied.current) {
    fallbackApplied.current = true;
    applyFontFallback();
  }

  React.useEffect(() => {
    rescheduleReminders();
    settingsService
      .getBoolean(SETTING_KEYS.onboardingSeen)
      .then((seen) => {
        if (!seen || (__DEV__ && FORCE_ONBOARDING)) setShowOnboarding(true);
      })
      .catch(() => {}); // ante error, no mostramos onboarding (no bloqueamos)
  }, []);

  React.useEffect(() => {
    if (!fontsReady) return;
    // Con las fuentes listas, el splash JS ya está montado:
    // ocultamos el splash nativo para evitar el flash entre ambos.
    SplashScreen.hideAsync().catch(() => {});
  }, [fontsReady]);

  const handleOnboardingFinish = React.useCallback(() => {
    settingsService.setBoolean(SETTING_KEYS.onboardingSeen, true).catch(() => {});
    setShowOnboarding(false);

    // Priming suave: explicamos el valor ANTES de disparar el diálogo nativo.
    // iOS solo permite pedir permiso una vez, así que reservamos ese intento
    // para usuarios que opten activamente por activar recordatorios.
    Alert.alert(
      i18n.t('notif.priming.title'),
      i18n.t('notif.priming.body'),
      [
        { text: i18n.t('notif.priming.later'), style: 'cancel' },
        {
          text: i18n.t('notif.priming.enable'),
          onPress: () => {
            notificationService.ensureAndroidChannel();
            notificationService.requestPermissions();
          },
        },
      ],
    );
  }, []);

  const navTheme: Theme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      primary: colors.textPrimary,
      background: colors.bg,
      card: colors.surface,
      text: colors.textPrimary,
      border: colors.hairline,
      notification: colors.streak,
    },
  };

  // El splash nativo sigue visible mientras cargan las fuentes.
  if (!fontsReady) return null;

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <StatusBar style="auto" />
        <NavigationContainer theme={navTheme}>
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              cardStyle: { backgroundColor: colors.bg },
            }}
          >
            <Stack.Screen name="Tabs" component={Tabs} />
            <Stack.Screen
              name="CreateHabit"
              component={CreateHabitScreen}
              options={{ presentation: 'modal' }}
            />
            <Stack.Screen name="HabitDetail" component={HabitDetailScreen} />
            <Stack.Screen name="Legal" component={LegalScreen} />
          </Stack.Navigator>
        </NavigationContainer>
        {!splashDone && (
          <SplashOverlay onFinish={() => setSplashDone(true)} />
        )}
        {splashDone && showOnboarding && (
          <OnboardingOverlay onFinish={handleOnboardingFinish} />
        )}
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

// Sentry.wrap envuelve el componente para capturar errores de render
// y conectar el árbol React con el SDK nativo.
export default SENTRY_DSN ? Sentry.wrap(App) : App;
