# react-native-utpalcn-webp-converter

Converting jpg/png to webp

## Installation

```sh
npm install react-native-utpalcn-webp-converter
or
yarn add react-native-utpalcn-webp-converter

//For iOS only
npx pod-install ios
```

## Usage

```js
import { convertToWebP, isWebPSupported } from 'react-native-utpalcn-webp-converter';

//Check WebP support first
const supported = await isWebPSupported();

convertToWebP(imageUri)
    .then((result) => {
        if (result.success) {
            console.log(
                `Conversion successful!\n` +
                `Output: ${result.outputPath}\n` +
                `Original size: ${result.originalSize} bytes\n` +
                `Compressed size: ${result.compressedSize} bytes\n` +
                `Compression ratio: ${((1 - result.compressedSize! / result.originalSize!) * 100).toFixed(1)}%`
            );
        } else {
            console.log('Error', result.error || 'Conversion failed');
        }
    })
```

## Contributing

See the [contributing guide](CONTRIBUTING.md) to learn how to contribute to the repository and the development workflow.

## License

MIT

---

Made with [create-react-native-library](https://github.com/callstack/react-native-builder-bob)
