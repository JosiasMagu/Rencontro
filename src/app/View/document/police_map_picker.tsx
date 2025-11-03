import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Text,
} from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useNavigation, useRoute } from '@react-navigation/native';

type PolicePost = { id: string; name: string; lat: number; lng: number; address?: string };

export default function PoliceMapPickerView() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const onSelect = route.params?.onSelect;

  const [region, setRegion] = useState<Region | null>(null);
  const [loading, setLoading] = useState(true);
  const [policePosts, setPolicePosts] = useState<PolicePost[]>([]);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  // 🔹 Obtém localização e busca esquadras
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Erro', 'Permissão de localização negada.');
          setLoading(false);
          return;
        }

        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        const userLat = loc.coords.latitude;
        const userLng = loc.coords.longitude;

        setUserLocation({ lat: userLat, lng: userLng });
        setRegion({
          latitude: userLat,
          longitude: userLng,
          latitudeDelta: 0.08,
          longitudeDelta: 0.08,
        });

        const posts = await fetchNearbyPolice(userLat, userLng);
        setPolicePosts(posts);
      } catch (error) {
        console.error('Erro ao buscar localização ou postos:', error);
        Alert.alert('Erro', 'Falha ao carregar postos policiais próximos.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // 🔹 Seleciona um posto e volta
  const handleSelect = (post: PolicePost) => {
    if (onSelect) onSelect(post.name);
    navigation.goBack();
  };

  // 🔹 Recarregar manualmente
  const reload = async () => {
    if (!userLocation) return;
    setLoading(true);
    try {
      const posts = await fetchNearbyPolice(userLocation.lat, userLocation.lng);
      setPolicePosts(posts);
    } catch {
      Alert.alert('Erro', 'Não foi possível atualizar os postos.');
    } finally {
      setLoading(false);
    }
  };

  if (loading || !region) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0A57CC" />
        <Text style={{ marginTop: 10, color: '#555' }}>Carregando mapa...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={region}
        showsUserLocation
        showsMyLocationButton
      >
        {policePosts.map((post) => (
          <Marker
            key={post.id}
            coordinate={{ latitude: post.lat, longitude: post.lng }}
            title={post.name}
            description={post.address || 'Posto policial'}
            pinColor="#0A57CC"
            onPress={() => handleSelect(post)}
          />
        ))}
      </MapView>

      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={22} color="#fff" />
      </TouchableOpacity>

      <TouchableOpacity style={styles.reloadBtn} onPress={reload}>
        <Ionicons name="refresh" size={22} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

/**
 * 🔍 Busca todos os postos policiais num raio de 10 km via OpenStreetMap (Overpass API)
 * Gratuito e sem necessidade de API Key
 */
async function fetchNearbyPolice(lat: number, lng: number): Promise<PolicePost[]> {
  const radius = 10000; // 10 km
  const query = `
    [out:json][timeout:25];
    (
      node(around:${radius},${lat},${lng})["amenity"="police"];
      way(around:${radius},${lat},${lng})["amenity"="police"];
      relation(around:${radius},${lat},${lng})["amenity"="police"];
    );
    out center;
  `;

  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    body: query,
    headers: { 'Content-Type': 'text/plain' },
  });

  const data = await res.json();

  if (!data?.elements) return [];

  return data.elements
    .map((el: any) => {
      const latCoord = el.lat ?? el.center?.lat;
      const lonCoord = el.lon ?? el.center?.lon;
      const name =
        el.tags?.name ||
        el.tags?.['operator'] ||
        el.tags?.['addr:place'] ||
        'Posto Policial';
      const address =
        el.tags?.['addr:full'] ||
        el.tags?.['addr:street'] ||
        el.tags?.['addr:city'];
      return {
        id: `${el.type}/${el.id}`,
        name,
        lat: latCoord,
        lng: lonCoord,
        address,
      } as PolicePost;
    })
    .filter((p: PolicePost) => p.lat && p.lng);
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  backBtn: {
    position: 'absolute',
    top: 50,
    left: 20,
    backgroundColor: '#0A57CC',
    borderRadius: 30,
    padding: 8,
    elevation: 4,
  },
  reloadBtn: {
    position: 'absolute',
    bottom: 40,
    right: 20,
    backgroundColor: '#0A57CC',
    borderRadius: 30,
    padding: 10,
    elevation: 4,
  },
});
