import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from './src/redux/store';
import NetInfo from '@react-native-community/netinfo';
import AppNavigator from './src/navigation/AppNavigator';
import { initializeAppRequest, syncNowRequest } from './src/redux/tasksSlice';

const Root = () => {
  useEffect(() => {
    store.dispatch(initializeAppRequest());
  }, []);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      if (state.isConnected) {
        store.dispatch(syncNowRequest());
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <AppNavigator />
  );
};

export default function App() {
  return (
    <Provider store={store}>
      <Root />
    </Provider>
  );
}
