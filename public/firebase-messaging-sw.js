
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

// These values are public and safe to include in the service worker.
// They match the config used in the main app.
firebase.initializeApp({
  apiKey: "AIzaSyCGZlSis8u89xaac0gvMwKAjQWC74L8DEA",
  authDomain: "studio-4090231909-3ca0a.firebaseapp.com",
  projectId: "studio-4090231909-3ca0a",
  storageBucket: "studio-4090231909-3ca0a.appspot.com",
  messagingSenderId: "1036209432754",
  appId: "1:1036209432754:web:c6a62bc0ffcb6c46d2c1ab"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message ', payload);
  const notificationTitle = payload.notification.title;
  const notificationOptions = {
    body: payload.notification.body,
    icon: '/firebase-logo.png'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
