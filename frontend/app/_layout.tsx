import React from 'react';
import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../contexts/AuthContext';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PaperProvider } from 'react-native-paper';

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PaperProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="auth/login" options={{ headerShown: true, title: 'Giriş Yap' }} />
              <Stack.Screen name="auth/register" options={{ headerShown: true, title: 'Kayıt Ol' }} />
              <Stack.Screen name="trips/search" options={{ headerShown: true, title: 'Sefer Sonuçları' }} />
              <Stack.Screen name="trips/[id]" options={{ headerShown: true, title: 'Sefer Detayı' }} />
              <Stack.Screen name="bookings/[id]" options={{ headerShown: true, title: 'Biletim' }} />
              <Stack.Screen name="profile/index" options={{ headerShown: true, title: 'Profil' }} />
            </Stack>
          </AuthProvider>
        </QueryClientProvider>
      </PaperProvider>
    </GestureHandlerRootView>
  );
}
