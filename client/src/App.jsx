import { useState } from 'react';
import LocationScreen from './screens/Location/LocationScreen';
import HomeScreen from './screens/Home/HomeScreen';
import ChatScreen from './screens/Chat/ChatScreen';

export default function App() {
  const [screen, setScreen] = useState('location');
  const [userLocation, setUserLocation] = useState(null);

  if (screen === 'location') {
    return (
      <LocationScreen
        onComplete={(loc) => {
          setUserLocation(loc);
          setScreen('home');
        }}
        onSkip={() => setScreen('home')}
      />
    );
  }

  if (screen === 'chat') {
    return <ChatScreen onBack={() => setScreen('home')} />;
  }

  return <HomeScreen onChat={() => setScreen('chat')} />;
}
