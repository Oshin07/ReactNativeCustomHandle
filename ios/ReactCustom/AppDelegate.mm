
#import "AppDelegate.h"

#import <React/RCTBundleURLProvider.h>
#import <React/RCTLinkingManager.h>

#import <UserNotifications/UserNotifications.h>
#import <CleverTap-iOS-SDK/CleverTap.h>
#import <Clevertap-react-native/CleverTapReactManager.h>

@interface AppDelegate () <UNUserNotificationCenterDelegate, CleverTapPushNotificationDelegate, CleverTapURLDelegate>
@end

@implementation AppDelegate

// 🚀 APP LAUNCH
- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  self.moduleName = @"ReactCustom";
  self.initialProps = @{};

  // CleverTap setup
  [CleverTap autoIntegrate];
  [[CleverTapReactManager sharedInstance] applicationDidLaunchWithOptions:launchOptions];

  [CleverTap sharedInstance].pushNotificationDelegate = self;
  [[CleverTap sharedInstance] setUrlDelegate:self];

  // 🔥 VERY IMPORTANT — enables tap callbacks
  UNUserNotificationCenter *center = [UNUserNotificationCenter currentNotificationCenter];
  center.delegate = self;

  // Push permission
  [center requestAuthorizationWithOptions:(UNAuthorizationOptionSound |
                                           UNAuthorizationOptionAlert |
                                           UNAuthorizationOptionBadge)
                        completionHandler:^(BOOL granted, NSError * _Nullable error) {
    if (!error) {
      dispatch_async(dispatch_get_main_queue(), ^{
        [[UIApplication sharedApplication] registerForRemoteNotifications];
      });
    }
  }];

  // 🔥 KILLED STATE (app opened via push tap)
  NSDictionary *remotePayload = launchOptions[UIApplicationLaunchOptionsRemoteNotificationKey];
  if (remotePayload) {
    NSLog(@"🔥 IOS_LAUNCH_PAYLOAD::: %@", remotePayload);

    [[NSUserDefaults standardUserDefaults] setObject:remotePayload forKey:@"CT_LAUNCH_NOTIFICATION_PAYLOAD"];
    [[NSUserDefaults standardUserDefaults] synchronize];
  }

  return [super application:application didFinishLaunchingWithOptions:launchOptions];
}

// RN bundle
- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge
{
#if DEBUG
  return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
#else
  return [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
#endif
}

// APNs success
- (void)application:(UIApplication *)application
didRegisterForRemoteNotificationsWithDeviceToken:(NSData *)deviceToken
{
  [[CleverTap sharedInstance] setPushToken:deviceToken];
  NSLog(@"APNs token registered with CleverTap");
}

// APNs failure
- (void)application:(UIApplication *)application
didFailToRegisterForRemoteNotificationsWithError:(NSError *)error
{
  NSLog(@"Push registration failed: %@", error.localizedDescription);
}

#pragma mark - NOTIFICATION HANDLING

// 📩 FOREGROUND ARRIVAL (NO CLICK HERE)
- (void)userNotificationCenter:(UNUserNotificationCenter *)center
       willPresentNotification:(UNNotification *)notification
         withCompletionHandler:(void (^)(UNNotificationPresentationOptions options))completionHandler
{
  NSDictionary *userInfo = notification.request.content.userInfo;

  // impression tracking
  [[CleverTap sharedInstance] recordNotificationViewedEventWithData:userInfo];

  completionHandler(UNNotificationPresentationOptionAlert |
                    UNNotificationPresentationOptionBadge |
                    UNNotificationPresentationOptionSound);
}

// 👆🔥 THIS IS THE MAIN METHOD YOU WERE MISSING PROPERLY
// WORKS FOR: foreground tap + background tap + killed tap
- (void)userNotificationCenter:(UNUserNotificationCenter *)center
didReceiveNotificationResponse:(UNNotificationResponse *)response
         withCompletionHandler:(void (^)(void))completionHandler
{
  NSDictionary *userInfo = response.notification.request.content.userInfo;

  NSLog(@"🔥 IOS_TAP_PAYLOAD::: %@", userInfo);

  // REQUIRED for CleverTap deep link / handling
  [[CleverTap sharedInstance] handleNotificationWithData:userInfo];

  // Store for JS
  [[NSUserDefaults standardUserDefaults] setObject:userInfo forKey:@"CT_LAUNCH_NOTIFICATION_PAYLOAD"];
  [[NSUserDefaults standardUserDefaults] synchronize];

  completionHandler();
}

// Optional CleverTap fallback
- (void)pushNotificationTappedWithCustomExtras:(NSDictionary *)customExtras
{
  NSLog(@"🔥 CT_CUSTOM_TAP::: %@", customExtras);

  if (customExtras) {
    [[NSUserDefaults standardUserDefaults] setObject:customExtras forKey:@"CT_LAUNCH_NOTIFICATION_PAYLOAD"];
    [[NSUserDefaults standardUserDefaults] synchronize];
  }
}

// Deep link handling
- (BOOL)shouldHandleCleverTapURL:(NSURL *)url forChannel:(CleverTapChannel)channel
{
  NSLog(@"Handling CleverTap URL: %@ channel: %ld", url, (long)channel);
  return YES;
}

// React Native linking
- (BOOL)application:(UIApplication *)application
            openURL:(NSURL *)url
            options:(NSDictionary<UIApplicationOpenURLOptionsKey,id> *)options
{
  return [RCTLinkingManager application:application openURL:url options:options];
}

@end
