import { NativeModules, Platform } from 'react-native';

const LINKING_ERROR =
  `The package 'react-native-utpalcn-webp-converter' doesn't seem to be linked. Make sure: \n\n` +
  Platform.select({ ios: "- You have run 'pod install'\n", default: '' }) +
  '- You rebuilt the app after installing the package\n' +
  '- You are not using Expo Go\n';

const UtpalcnWebpConverter = NativeModules.UtpalcnWebpConverter
  ? NativeModules.UtpalcnWebpConverter
  : new Proxy(
      {},
      {
        get() {
          throw new Error(LINKING_ERROR);
        },
      }
    );

export interface ConvertOptions {
  quality?: number; // 0-100, default 80
  outputPath?: string; // Optional output path
}

export interface ConvertResult {
  success: boolean;
  outputPath?: string;
  error?: string;
  originalSize?: number;
  compressedSize?: number;
}

export function convertToWebP(
  inputPath: string,
  options: ConvertOptions = {}
): Promise<ConvertResult> {
  return UtpalcnWebpConverter.convertToWebP(inputPath, options);
}

export function isWebPSupported(): Promise<boolean> {
  return UtpalcnWebpConverter.isWebPSupported();
}

export default {
  convertToWebP,
  isWebPSupported,
};
