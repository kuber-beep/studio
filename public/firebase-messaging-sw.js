
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging-compat.js');

// These values are placeholders. In a real environment, these would be 
// populated by the Firebase initialization process.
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
    icon: 'https://picsum.photos/seed/kuber/192/192'
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
