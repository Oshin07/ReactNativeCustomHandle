package com.reactcustom;

import android.os.Bundle;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;

public class LaunchNotificationModule extends ReactContextBaseJavaModule {

  public LaunchNotificationModule(ReactApplicationContext reactContext) {
    super(reactContext);
  }

  @NonNull
  @Override
  public String getName() {
    return "LaunchNotificationModule";
  }

  @ReactMethod
  public void getPayload(Promise promise) {
    try {
      Bundle bundle = com.reactcustom.MainActivity.launchNotificationExtras;
      if (bundle == null) {
        promise.resolve(null);
        return;
      }

      WritableMap map = Arguments.fromBundle(bundle);
      promise.resolve(map);
    } catch (Exception e) {
      promise.reject("ERR_GET_PAYLOAD", e);
    }
  }
}