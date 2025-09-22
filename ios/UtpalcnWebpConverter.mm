#import "UtpalcnWebpConverter.h"
#import "SDWebImageWebPCoder.h"
#import <React/RCTLog.h>
#import <UIKit/UIKit.h>

@implementation UtpalcnWebpConverter
RCT_EXPORT_MODULE()

RCT_EXPORT_METHOD(convertToWebP:(NSString *)inputPath
                  options:(NSDictionary *)options
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
    dispatch_async(dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0), ^{
        @try {
            NSNumber *qualityNum = options[@"quality"];
            CGFloat quality = qualityNum ? [qualityNum floatValue] / 100.0f : 0.7f;

            NSString *outputPath = options[@"outputPath"];
            if (![[NSFileManager defaultManager] fileExistsAtPath:inputPath]) {
                reject(@"FILE_NOT_FOUND", [NSString stringWithFormat:@"Input file does not exist: %@", inputPath], nil);
                return;
            }

            // Load image
            UIImage *image = [UIImage imageWithContentsOfFile:inputPath];
            if (!image) {
                reject(@"DECODE_ERROR", @"Failed to decode image file", nil);
                return;
            }

            // Generate output path if not provided
            if (!outputPath) {
                outputPath = [self generateOutputPath:inputPath];
            }

            // Ensure directory exists
            NSString *outputDir = [outputPath stringByDeletingLastPathComponent];
            [[NSFileManager defaultManager] createDirectoryAtPath:outputDir
                                      withIntermediateDirectories:YES
                                                       attributes:nil
                                                            error:nil];

            // Encode to WebP using SDWebImageWebPCoder
            SDImageWebPCoder *webpCoder = [SDImageWebPCoder sharedCoder];
            NSDictionary *encodeOptions = @{
                SDImageCoderEncodeCompressionQuality : @(quality)
            };

            NSData *webpData = [webpCoder encodedDataWithImage:image format:SDImageFormatWebP options:encodeOptions];

            if (webpData && [webpData writeToFile:outputPath atomically:YES]) {
                NSDictionary *origAttr = [[NSFileManager defaultManager] attributesOfItemAtPath:inputPath error:nil];
                NSDictionary *newAttr = [[NSFileManager defaultManager] attributesOfItemAtPath:outputPath error:nil];

                resolve(@{
                    @"success": @YES,
                    @"outputPath": outputPath,
                    @"originalSize": origAttr[NSFileSize] ?: @0,
                    @"compressedSize": newAttr[NSFileSize] ?: @0
                });
            } else {
                reject(@"CONVERSION_FAILED", @"Failed to encode image to WebP", nil);
            }
        }
        @catch (NSException *exception) {
            reject(@"UNKNOWN_ERROR", exception.reason, nil);
        }
    });
}

RCT_EXPORT_METHOD(isWebPSupported:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
    // With SDWebImageWebPCoder, WebP encode/decode is supported on all iOS versions
    resolve(@YES);
}

- (NSString *)generateOutputPath:(NSString *)inputPath {
    NSString *fileName = [inputPath lastPathComponent];
    NSString *nameWithoutExt = [fileName stringByDeletingPathExtension];

    NSArray *paths = NSSearchPathForDirectoriesInDomains(NSCachesDirectory, NSUserDomainMask, YES);
    NSString *cacheDirectory = [paths objectAtIndex:0];

    return [cacheDirectory stringByAppendingPathComponent:[nameWithoutExt stringByAppendingString:@".webp"]];
}

@end

