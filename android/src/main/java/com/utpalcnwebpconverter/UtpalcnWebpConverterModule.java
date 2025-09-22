package com.utpalcnwebpconverter;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Environment;
import android.util.Log;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.WritableNativeMap;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;

public class UtpalcnWebpConverterModule extends ReactContextBaseJavaModule {
    private static final String TAG = "UtpalcnWebpConverterModule";
    private final ReactApplicationContext reactContext;

    public UtpalcnWebpConverterModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
    }

    @Override
    public String getName() {
        return "UtpalcnWebpConverter";
    }

    @ReactMethod
    public void convertToWebP(String inputPath, ReadableMap options, Promise promise) {
        try {
            // Get options
            int quality = options.hasKey("quality") ? options.getInt("quality") : 80;
            String outputPath = options.hasKey("outputPath") ? 
                options.getString("outputPath") : generateOutputPath(inputPath);

            // Validate quality
            if (quality < 0 || quality > 100) {
                promise.reject("INVALID_QUALITY", "Quality must be between 0 and 100");
                return;
            }

            // Check if input file exists
            File inputFile = new File(inputPath);
            if (!inputFile.exists()) {
                promise.reject("FILE_NOT_FOUND", "Input file does not exist: " + inputPath);
                return;
            }

            // Get original file size
            long originalSize = inputFile.length();

            // Load bitmap
            Bitmap bitmap = BitmapFactory.decodeFile(inputPath);
            if (bitmap == null) {
                promise.reject("DECODE_ERROR", "Failed to decode image file");
                return;
            }

            // Create output directory if needed
            File outputFile = new File(outputPath);
            File outputDir = outputFile.getParentFile();
            if (outputDir != null && !outputDir.exists()) {
                outputDir.mkdirs();
            }

            // Convert to WebP
            FileOutputStream fos = new FileOutputStream(outputFile);
            boolean success = bitmap.compress(Bitmap.CompressFormat.WEBP, quality, fos);
            fos.close();
            bitmap.recycle();

            if (success) {
                long compressedSize = outputFile.length();
                
                WritableMap result = new WritableNativeMap();
                result.putBoolean("success", true);
                result.putString("outputPath", outputPath);
                result.putDouble("originalSize", originalSize);
                result.putDouble("compressedSize", compressedSize);
                
                promise.resolve(result);
            } else {
                promise.reject("CONVERSION_FAILED", "Failed to convert image to WebP");
            }

        } catch (IOException e) {
            Log.e(TAG, "IO Error during conversion", e);
            promise.reject("IO_ERROR", e.getMessage());
        } catch (Exception e) {
            Log.e(TAG, "Unexpected error during conversion", e);
            promise.reject("UNKNOWN_ERROR", e.getMessage());
        }
    }

    @ReactMethod
    public void isWebPSupported(Promise promise) {
        // WebP is supported on Android 4.0+ (API 14+)
        promise.resolve(android.os.Build.VERSION.SDK_INT >= 14);
    }

    private String generateOutputPath(String inputPath) {
        File inputFile = new File(inputPath);
        String fileName = inputFile.getName();
        String nameWithoutExt = fileName.substring(0, fileName.lastIndexOf('.'));
        
        File cacheDir = reactContext.getCacheDir();
        return new File(cacheDir, nameWithoutExt + ".webp").getAbsolutePath();
    }
}

