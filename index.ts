import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';

// ⚠️ Firebase antes de tudo
import './src/app/config/firebaseConfig';

import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);
