#import "LaunchNotificationModule.h"
#import <Foundation/Foundation.h>
#import <React/RCTBridgeModule.h>

@implementation LaunchNotificationModule

RCT_EXPORT_MODULE();

+ (BOOL)requiresMainQueueSetup
{
  return YES;
}

RCT_REMAP_METHOD(getPayload,
                 getPayloadWithResolver:(RCTPromiseResolveBlock)resolve
                 rejecter:(RCTPromiseRejectBlock)reject)
{
  NSDictionary *payload = [[NSUserDefaults standardUserDefaults] objectForKey:@"CT_LAUNCH_NOTIFICATION_PAYLOAD"];
  if (payload) {
    resolve(payload);
  } else {
    resolve(nil);
  }
}

RCT_EXPORT_METHOD(clearPayload)
{
  [[NSUserDefaults standardUserDefaults] removeObjectForKey:@"CT_LAUNCH_NOTIFICATION_PAYLOAD"];
  [[NSUserDefaults standardUserDefaults] synchronize];
}

@end
