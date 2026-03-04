
'use client';

import { useEffect } from 'react';
import { useUser, useFirestore, useFirebaseApp } from '@/firebase';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { NEXT_PUBLIC_VAPID_KEY } from '@/lib/app-config';

export function NotificationManager() {
  const { user } = useUser();
  const firestore = useFirestore();
  const firebaseApp = useFirebaseApp();
  const { toast } = useToast();

  useEffect(() => {
    // Check for browser support before attempting registration
    if (!user || typeof window === 'undefined') return;
    
    const isSupported = 'serviceWorker' in navigator && 'Notification' in window;
    if (!isSupported) {
      console.warn('Notifications are not supported in this browser.');
      return;
    }

    const setupNotifications = async () => {
      try {
        const messaging = getMessaging(firebaseApp);

        // Request permission
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          // Get token
          const token = await getToken(messaging, {
            vapidKey: NEXT_PUBLIC_VAPID_KEY,
          });

          if (token) {
            // Save token to Firestore
            const userRef = doc(firestore, 'users', user.uid);
            await updateDoc(userRef, { fcmToken: token });
            console.log('FCM Token registered:', token);
          } else {
            console.warn('No registration token available. Request permission to generate one.');
          }
        }

        // Listen for foreground messages
        onMessage(messaging, (payload) => {
          console.log('Foreground message received:', payload);
          toast({
            title: payload.notification?.title || 'Notification',
            description: payload.notification?.body || 'You have a new message.',
          });
        });
      } catch (error) {
        console.error('Error setting up notifications:', error);
      }
    };

    setupNotifications();
  }, [user, firestore, firebaseApp, toast]);

  return null; // This component doesn't render any UI
}
