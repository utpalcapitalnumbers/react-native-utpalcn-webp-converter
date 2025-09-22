import {
  convertToWebP,
  isWebPSupported,
} from 'react-native-utpalcn-webp-converter';
import { Text, View, Alert, Button, Image } from 'react-native';
import { useState } from 'react';
import { launchImageLibrary } from 'react-native-image-picker';

export default function App() {
  const [result, setResult] = useState<string>('');
  const [imageUrl, setImageUrl] = useState('');

  const handleConvertImage = async () => {
    try {
      //NOTE - Check WebP support first
      const supported = await isWebPSupported();
      if (!supported) {
        Alert.alert('Error', 'WebP format is not supported on this device');
        return;
      }
      const options: any = {
        mediaType: 'photo', // or 'video' or 'mixed'
        selectionLimit: 1, // set to 0 for unlimited
      };
      //NOTE - Pick an image
      launchImageLibrary(options, (response) => {
        console.log('Response: ', response);
        if (response.assets && response.assets[0]) {
          let imageUri = response.assets[0].uri!;
          let newImgUri = imageUri;

          if (imageUri.startsWith('file://')) {
            newImgUri = newImgUri.replace('file://', '');
          }

          console.log('imageUri: ', newImgUri);
          //NOTE - Convert to WebP
          convertToWebP(newImgUri)
            .then((result) => {
              console.log('compressResult: ', result);
              if (result.success) {
                setResult(
                  `Conversion successful!\n` +
                    `Output: ${result.outputPath}\n` +
                    `Original size: ${result.originalSize} bytes\n` +
                    `Compressed size: ${result.compressedSize} bytes\n` +
                    `Compression ratio: ${((1 - result.compressedSize! / result.originalSize!) * 100).toFixed(1)}%`
                );
                let outputPath = result.outputPath!;
                if (imageUri.startsWith('file://')) {
                  outputPath = 'file://' + outputPath;
                }
                setImageUrl(outputPath);
              } else {
                console.log('Error', result.error || 'Conversion failed');
              }
            })
            .catch((error) => {
              console.log('ErrorConvertToWebP', error.message);
            });
        }
      }).catch((err) => {
        console.log(err);
      });
    } catch (error: any) {
      console.log('Error', error.message);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
      }}
    >
      <Button title="Convert Image to WebP" onPress={handleConvertImage} />
      {result ? <Text style={{ marginTop: 20 }}>{result}</Text> : null}
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={{ width: 200, height: 200, resizeMode: 'contain' }}
        />
      ) : null}
    </View>
  );
}
