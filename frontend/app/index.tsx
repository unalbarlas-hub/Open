import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import CityPicker from '../components/CityPicker';
import * as Location from 'expo-location';

export default function HomeScreen() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [fromCity, setFromCity] = React.useState('');
  const [toCity, setToCity] = React.useState('');
  const [date, setDate] = React.useState(new Date().toISOString().split('T')[0]);
  const [showFromPicker, setShowFromPicker] = React.useState(false);
  const [showToPicker, setShowToPicker] = React.useState(false);
  const [loadingLocation, setLoadingLocation] = React.useState(false);

  React.useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      setLoadingLocation(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = location.coords;
        
        // Konuma göre şehir belirle (basit yaklaşım - gerçekte reverse geocoding kullanılır)
        const nearestCity = getNearestCity(latitude, longitude);
        if (nearestCity) {
          setFromCity(nearestCity);
        }
      }
    } catch (error) {
      console.log('Konum alınamadı:', error);
    } finally {
      setLoadingLocation(false);
    }
  };

  const getNearestCity = (lat: number, lng: number) => {
    // Türk şehirlerinin koordinatları
    const cities = [
      { name: 'Istanbul', lat: 41.0082, lng: 28.9784 },
      { name: 'Ankara', lat: 39.9334, lng: 32.8597 },
      { name: 'İzmir', lat: 38.4237, lng: 27.1428 },
      { name: 'Antalya', lat: 36.8969, lng: 30.7133 },
      { name: 'Bursa', lat: 40.1826, lng: 29.0665 },
    ];

    let nearest = cities[0];
    let minDistance = getDistance(lat, lng, nearest.lat, nearest.lng);

    cities.forEach(city => {
      const distance = getDistance(lat, lng, city.lat, city.lng);
      if (distance < minDistance) {
        minDistance = distance;
        nearest = city;
      }
    });

    return nearest.name;
  };

  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Dünya'nın yarıçapı (km)
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const handleSearch = () => {
    if (!fromCity || !toCity) {
      Alert.alert('Eksik Bilgi', 'Lütfen nereden ve nereye gitmek istediğinizi seçin');
      return;
    }
    // Navigate to search results
    router.push(`/trips/search?from=${fromCity}&to=${toCity}&date=${date}`);
  };

  const handleProfilePress = () => {
    if (isAuthenticated) {
      router.push('/profile/index');
    } else {
      router.push('/auth/login');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>Merhaba! 👋</Text>
            <View style={styles.locationRow}>
              {loadingLocation ? (
                <ActivityIndicator size="small" color="#2563eb" />
              ) : fromCity ? (
                <>
                  <Ionicons name="location" size={14} color="#2563eb" />
                  <Text style={styles.locationText}>{fromCity}</Text>
                </>
              ) : (
                <Text style={styles.subtitle}>Nereye seyahat etmek istersiniz?</Text>
              )}
            </View>
          </View>
          <TouchableOpacity style={styles.profileButton} onPress={handleProfilePress}>
            <Ionicons name="person-circle-outline" size={32} color="#2563eb" />
          </TouchableOpacity>
        </View>

        {/* Search Card */}
        <View style={styles.searchCard}>
          <View style={styles.searchHeader}>
            <Ionicons name="bus" size={24} color="#2563eb" />
            <Text style={styles.searchTitle}>Bilet Ara</Text>
          </View>

          {/* From City */}
          <TouchableOpacity style={styles.inputContainer} onPress={() => setShowFromPicker(true)}>
            <View style={styles.inputIcon}>
              <Ionicons name="location" size={20} color="#6b7280" />
            </View>
            <Text style={[styles.inputText, !fromCity && styles.placeholder]}>
              {fromCity || 'Nereden?'}
            </Text>
          </TouchableOpacity>

          {/* Swap Button */}
          <View style={styles.swapContainer}>
            <TouchableOpacity 
              style={styles.swapButton}
              onPress={() => {
                const temp = fromCity;
                setFromCity(toCity);
                setToCity(temp);
              }}
            >
              <Ionicons name="swap-vertical" size={20} color="#2563eb" />
            </TouchableOpacity>
          </View>

          {/* To City */}
          <TouchableOpacity style={styles.inputContainer} onPress={() => setShowToPicker(true)}>
            <View style={styles.inputIcon}>
              <Ionicons name="location" size={20} color="#6b7280" />
            </View>
            <Text style={[styles.inputText, !toCity && styles.placeholder]}>
              {toCity || 'Nereye?'}
            </Text>
          </TouchableOpacity>

          {/* Date */}
          <View style={styles.inputContainer}>
            <View style={styles.inputIcon}>
              <Ionicons name="calendar" size={20} color="#6b7280" />
            </View>
            <TextInput
              style={styles.input}
              placeholder="Tarih"
              placeholderTextColor="#9ca3af"
              value={date}
              onChangeText={setDate}
            />
          </View>

          {/* Search Button */}
          <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
            <Text style={styles.searchButtonText}>Sefer Ara</Text>
            <Ionicons name="search" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Popular Routes with Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Popüler Rotalar</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.routesScroll}>
            <RouteCard from="Istanbul" to="Ankara" price="350" travelers={1247} rating={4.8} />
            <RouteCard from="Istanbul" to="İzmir" price="400" travelers={982} rating={4.7} />
            <RouteCard from="Ankara" to="Antalya" price="450" travelers={756} rating={4.9} />
            <RouteCard from="İzmir" to="Antalya" price="380" travelers={643} rating={4.6} />
          </ScrollView>
        </View>

        {/* Trending This Week */}
        <View style={styles.section}>
          <View style={styles.trendHeader}>
            <Ionicons name="trending-up" size={20} color="#ef4444" />
            <Text style={styles.sectionTitle}>Bu Hafta Trend Olanlar</Text>
          </View>
          <View style={styles.trendingContainer}>
            <TrendingRoute rank={1} from="Istanbul" to="Ankara" growth={"+23%"} bookings={342} />
            <TrendingRoute rank={2} from="Ankara" to="İzmir" growth={"+18%"} bookings={278} />
            <TrendingRoute rank={3} from="Bursa" to="Antalya" growth={"+15%"} bookings={195} />
          </View>
        </View>

        {/* Top Routes Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>En Çok Seyahat Edilen Hatlar</Text>
          <View style={styles.routesStatsContainer}>
            <RouteStatCard 
              from="Istanbul" 
              to="Ankara" 
              percentage={35} 
              trips="1,247 seyahat"
              color="#2563eb"
            />
            <RouteStatCard 
              from="Istanbul" 
              to="İzmir" 
              percentage={28} 
              trips="982 seyahat"
              color="#7c3aed"
            />
            <RouteStatCard 
              from="Ankara" 
              to="Antalya" 
              percentage={22} 
              trips="756 seyahat"
              color="#0891b2"
            />
            <RouteStatCard 
              from="İzmir" 
              to="Antalya" 
              percentage={15} 
              trips="643 seyahat"
              color="#059669"
            />
          </View>
        </View>

        {/* Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Özellikler</Text>
          <View style={styles.featuresGrid}>
            <FeatureCard icon="sparkles" title="AI Asistan" description="Akıllı seyahat önerileri" />
            <FeatureCard icon="location" title="Canlı Takip" description="Araç konumunu görün" />
            <FeatureCard icon="shield-checkmark" title="Güvenli Ödeme" description="%100 güvenli" />
            <FeatureCard icon="star" title="En İyi Firmalar" description="Kaliteli hizmet" />
          </View>
        </View>
      </ScrollView>

      {/* City Pickers */}
      <CityPicker
        visible={showFromPicker}
        onClose={() => setShowFromPicker(false)}
        onSelect={(city) => setFromCity(city)}
        title="Nereden?"
      />
      <CityPicker
        visible={showToPicker}
        onClose={() => setShowToPicker(false)}
        onSelect={(city) => setToCity(city)}
        title="Nereye?"
      />
    </SafeAreaView>
  );
}

function RouteCard({ from, to, price, travelers, rating }: { from: string; to: string; price: string; travelers: number; rating: number }) {
  return (
    <TouchableOpacity style={styles.routeCard}>
      <View style={styles.routeHeader}>
        <Text style={styles.routeCity}>{from}</Text>
        <Ionicons name="arrow-forward" size={16} color="#6b7280" />
        <Text style={styles.routeCity}>{to}</Text>
      </View>
      <Text style={styles.routePrice}>{price} ₺'den başlayan</Text>
      <View style={styles.routeStats}>
        <View style={styles.statBadge}>
          <Ionicons name="people" size={12} color="#2563eb" />
          <Text style={styles.statText}>{travelers.toLocaleString('tr-TR')}</Text>
        </View>
        <View style={styles.statBadge}>
          <Ionicons name="star" size={12} color="#f59e0b" />
          <Text style={styles.statText}>{rating}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function TrendingRoute({ rank, from, to, growth, bookings }: { rank: number; from: string; to: string; growth: string; bookings: number }) {
  return (
    <View style={styles.trendingCard}>
      <View style={styles.trendingRank}>
        <Text style={styles.rankNumber}>#{rank}</Text>
      </View>
      <View style={styles.trendingInfo}>
        <View style={styles.trendingRoute}>
          <Text style={styles.trendingCity}>{from}</Text>
          <Ionicons name="arrow-forward" size={14} color="#64748b" />
          <Text style={styles.trendingCity}>{to}</Text>
        </View>
        <Text style={styles.trendingBookings}>{bookings} rezervasyon</Text>
      </View>
      <View style={styles.trendingGrowth}>
        <Ionicons name="trending-up" size={14} color="#10b981" />
        <Text style={styles.growthText}>{growth}</Text>
      </View>
    </View>
  );
}

function MiniTurkeyMap() {
  const routes = [
    { from: 'Istanbul', to: 'Ankara', x1: 70, y1: 40, x2: 85, y2: 50, weight: 3 },
    { from: 'Istanbul', to: 'İzmir', x1: 70, y1: 40, x2: 50, y2: 60, weight: 2.5 },
    { from: 'Ankara', to: 'Antalya', x1: 85, y1: 50, x2: 75, y2: 75, weight: 2 },
  ];

  return (
    <View style={styles.mapView}>
      {/* Basit Türkiye haritası gösterimi */}
      <View style={styles.mapBackground}>
        {routes.map((route, index) => (
          <View
            key={index}
            style={[
              styles.routeLine,
              {
                left: route.x1 + '%',
                top: route.y1 + '%',
                width: Math.abs(route.x2 - route.x1) + '%',
                height: Math.abs(route.y2 - route.y1) + '%',
              },
            ]}
          />
        ))}
        
        {/* Şehir noktaları */}
        <View style={[styles.cityDot, { left: '70%', top: '40%' }]}>
          <Text style={styles.cityLabel}>İST</Text>
        </View>
        <View style={[styles.cityDot, { left: '85%', top: '50%' }]}>
          <Text style={styles.cityLabel}>ANK</Text>
        </View>
        <View style={[styles.cityDot, { left: '50%', top: '60%' }]}>
          <Text style={styles.cityLabel}>İZM</Text>
        </View>
        <View style={[styles.cityDot, { left: '75%', top: '75%' }]}>
          <Text style={styles.cityLabel}>AYT</Text>
        </View>
      </View>
      <Text style={styles.mapCaption}>Canlı trafik ve doluluk oranları</Text>
    </View>
  );
}

function FeatureCard({ icon, title, description }: { icon: any; title: string; description: string }) {
  return (
    <View style={styles.featureCard}>
      <View style={styles.featureIcon}>
        <Ionicons name={icon} size={24} color="#2563eb" />
      </View>
      <Text style={styles.featureTitle}>{title}</Text>
      <Text style={styles.featureDescription}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 10,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 4,
  },
  locationText: {
    fontSize: 14,
    color: '#2563eb',
    fontWeight: '500',
  },
  profileButton: {
    padding: 4,
  },
  searchCard: {
    backgroundColor: '#fff',
    margin: 20,
    marginTop: 10,
    padding: 20,
    borderRadius: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  searchTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
    marginLeft: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 52,
    fontSize: 16,
    color: '#0f172a',
  },
  inputText: {
    flex: 1,
    height: 52,
    fontSize: 16,
    color: '#0f172a',
    lineHeight: 52,
  },
  placeholder: {
    color: '#9ca3af',
  },
  swapContainer: {
    alignItems: 'center',
    marginVertical: 4,
  },
  swapButton: {
    backgroundColor: '#eff6ff',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchButton: {
    backgroundColor: '#2563eb',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginTop: 8,
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 16,
  },
  routesScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  routeCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    width: 180,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  routeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  routeCity: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
    marginHorizontal: 4,
  },
  routePrice: {
    fontSize: 12,
    color: '#64748b',
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  featureCard: {
    backgroundColor: '#fff',
    width: '48%',
    padding: 16,
    borderRadius: 12,
    margin: '1%',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  featureIcon: {
    backgroundColor: '#eff6ff',
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  featureTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 12,
    color: '#64748b',
  },
  routeStats: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 8,
  },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statText: {
    fontSize: 11,
    color: '#2563eb',
    fontWeight: '600',
  },
  trendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  trendingContainer: {
    gap: 12,
  },
  trendingCard: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  trendingRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rankNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  trendingInfo: {
    flex: 1,
  },
  trendingRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  trendingCity: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  trendingBookings: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
  },
  trendingGrowth: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  growthText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#10b981',
  },
  mapContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  mapView: {
    alignItems: 'center',
  },
  mapBackground: {
    width: '100%',
    height: 200,
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    position: 'relative',
    overflow: 'hidden',
  },
  routeLine: {
    position: 'absolute',
    borderBottomWidth: 2,
    borderBottomColor: '#2563eb',
    borderStyle: 'dashed',
  },
  cityDot: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ translateX: -20 }, { translateY: -20 }],
  },
  cityLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  mapCaption: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 12,
    textAlign: 'center',
  },
});
