
// This file contains shared configuration variables for the application.

// IMPORTANT: Replace the placeholder URL below with the actual URL of your master deposit QR code image.
// This QR code will be shown to all users in the "Deposit Funds" dialog.
export const MASTER_DEPOSIT_QR_CODE_URL = "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=idphub@ptyes&pn=Rohit%20%20Raj";

// IMPORTANT: Replace this with your actual VAPID key from the Firebase Console 
// (Project Settings > Cloud Messaging > Web Push certificates).
export const NEXT_PUBLIC_VAPID_KEY = "REPLACE_WITH_YOUR_ACTUAL_VAPID_KEY";
