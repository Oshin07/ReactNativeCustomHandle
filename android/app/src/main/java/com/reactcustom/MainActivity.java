package com.reactcustom;

import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;

import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;

import com.clevertap.android.sdk.CleverTapAPI;
import com.facebook.react.ReactActivity;
import com.facebook.react.ReactActivityDelegate;
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint;
import com.facebook.react.defaults.DefaultReactActivityDelegate;

public class MainActivity extends ReactActivity {

  public static Bundle launchNotificationExtras = null;

  @Override
  protected void onCreate(@Nullable Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);

    // Capture killed-state launch payload
    Intent intent = getIntent();
    if (intent != null && intent.getExtras() != null) {
      launchNotificationExtras = new Bundle(intent.getExtras());
    }

    new Handler().postDelayed(this::askPushPermission, 1000);
  }

  @Override
  public void onNewIntent(Intent intent) {
    super.onNewIntent(intent);
    setIntent(intent);

    if (intent != null && intent.getExtras() != null) {
      launchNotificationExtras = new Bundle(intent.getExtras());
    }

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      CleverTapAPI cleverTapAPI = CleverTapAPI.getDefaultInstance(getApplicationContext());
      if (cleverTapAPI != null && intent != null && intent.getExtras() != null) {
        cleverTapAPI.pushNotificationClickedEvent(intent.getExtras());
      }
    }
  }

  @Override
  protected String getMainComponentName() {
    return "ReactCustom";
  }

  @Override
  protected ReactActivityDelegate createReactActivityDelegate() {
    return new DefaultReactActivityDelegate(
        this,
        getMainComponentName(),
        DefaultNewArchitectureEntryPoint.getFabricEnabled()
    );
  }

  private void askPushPermission() {
    if (Build.VERSION.SDK_INT >= 33) {
      if (ContextCompat.checkSelfPermission(
          this,
          android.Manifest.permission.POST_NOTIFICATIONS
      ) != PackageManager.PERMISSION_GRANTED) {

        CleverTapAPI cleverTapAPI = CleverTapAPI.getDefaultInstance(getApplicationContext());
        if (cleverTapAPI != null) {
          cleverTapAPI.promptForPushPermission(true);
        }
      }
    }
  }
}