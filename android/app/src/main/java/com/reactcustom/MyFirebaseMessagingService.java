package com.reactcustom;

import android.util.Log;

import com.clevertap.android.sdk.CleverTapAPI;
import com.clevertap.android.sdk.pushnotification.fcm.CTFcmMessageHandler;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

public class MyFirebaseMessagingService extends FirebaseMessagingService {

    private static final String TAG = "MyFCMService";

    @Override
    public void onMessageReceived(RemoteMessage message) {
        try {
            // Let CleverTap parse and display the push
            new CTFcmMessageHandler().createNotification(getApplicationContext(), message);
            Log.d(TAG, "CleverTap push handled successfully");
        } catch (Throwable t) {
            Log.e(TAG, "Error parsing FCM message", t);
        }
    }

    @Override
    public void onNewToken(String token) {
        super.onNewToken(token);

        Log.d(TAG, "FCM token refreshed: " + token);

        CleverTapAPI cleverTapAPI = CleverTapAPI.getDefaultInstance(getApplicationContext());
        if (cleverTapAPI != null) {
            cleverTapAPI.pushFcmRegistrationId(token, true);
        }
    }
}