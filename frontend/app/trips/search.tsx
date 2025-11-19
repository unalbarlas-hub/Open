import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { tripService } from '../../services/api';

interface Trip {
  id: string;
  company_name: string;
  from_city: string;
  to_city: string;
  departure_time: string;
  arrival_time: string;
  duration_minutes: number;
  price: number;
  available_seats: number;
  total_seats: number;
  vehicle_type: string;
  amenities: string[];
}

export default function TripSearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('price'); // price, time, duration

  useEffect(() => {
    searchTrips();
  }, []);

  const searchTrips = async () => {
    try {
      setLoading(true);
      const data = await tripService.searchTrips({
        from_city: params.from as string,
        to_city: params.to as string,
        date: params.date as string,
      });
      setTrips(data);
    } catch (error: any) {
      Alert.alert('Hata', 'Seferler yüklenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const sortedTrips = React.useMemo(() => {
    const sorted = [...trips];
    if (sortBy === 'price') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'time') {
      sorted.sort((a, b) => new Date(a.departure_time).getTime() - new Date(b.departure_time).getTime());
    } else if (sortBy === 'duration') {
      sorted.sort((a, b) => a.duration_minutes - b.duration_minutes);
    }
    return sorted;
  }, [trips, sortBy]);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}s ${mins}dk`;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Seferler aranıyor...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      {/* Header Info */}
      <View style={styles.header}>
        <Text style={styles.routeText}>
          {params.from} → {params.to}
        </Text>
        <Text style={styles.dateText}>{params.date}</Text>
        <Text style={styles.resultCount}>{trips.length} sefer bulundu</Text>
      </View>

      {/* Sort Options */}
      <View style={styles.sortContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <TouchableOpacity
            style={[styles.sortButton, sortBy === 'price' && styles.sortButtonActive]}
            onPress={() => setSortBy('price')}
          >
            <Ionicons name="cash-outline" size={16} color={sortBy === 'price' ? '#fff' : '#64748b'} />
            <Text style={[styles.sortButtonText, sortBy === 'price' && styles.sortButtonTextActive]}>
              En Ucuz
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.sortButton, sortBy === 'time' && styles.sortButtonActive]}
            onPress={() => setSortBy('time')}
          >
            <Ionicons name="time-outline" size={16} color={sortBy === 'time' ? '#fff' : '#64748b'} />
            <Text style={[styles.sortButtonText, sortBy === 'time' && styles.sortButtonTextActive]}>
              En Erken
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.sortButton, sortBy === 'duration' && styles.sortButtonActive]}
            onPress={() => setSortBy('duration')}
          >
            <Ionicons name="speedometer-outline" size={16} color={sortBy === 'duration' ? '#fff' : '#64748b'} />
            <Text style={[styles.sortButtonText, sortBy === 'duration' && styles.sortButtonTextActive]}>
              En Hızlı
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      {/* Trips List */}
      <ScrollView style={styles.tripsList} showsVerticalScrollIndicator={false}>
        {sortedTrips.map((trip) => (
          <TouchableOpacity
            key={trip.id}
            style={styles.tripCard}
            onPress={() => router.push(`/trips/${trip.id}`)}
          >
            <View style={styles.tripHeader}>
              <Text style={styles.companyName}>{trip.company_name}</Text>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{trip.vehicle_type}</Text>
              </View>
            </View>

            <View style={styles.tripTime}>
              <View style={styles.timeBlock}>
                <Text style={styles.time}>{formatTime(trip.departure_time)}</Text>
                <Text style={styles.city}>{trip.from_city}</Text>
              </View>

              <View style={styles.durationBlock}>
                <View style={styles.durationLine} />
                <Text style={styles.duration}>{formatDuration(trip.duration_minutes)}</Text>
                <Ionicons name="bus" size={16} color="#64748b" />
              </View>

              <View style={styles.timeBlock}>
                <Text style={styles.time}>{formatTime(trip.arrival_time)}</Text>
                <Text style={styles.city}>{trip.to_city}</Text>
              </View>
            </View>

            <View style={styles.tripFooter}>
              <View style={styles.amenitiesContainer}>
                {trip.amenities.slice(0, 3).map((amenity, index) => (
                  <View key={index} style={styles.amenityBadge}>
                    <Text style={styles.amenityText}>{amenity}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.priceContainer}>
                <Text style={styles.seatsText}>{trip.available_seats} koltuk</Text>
                <Text style={styles.price}>{trip.price.toFixed(0)} ₺</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#64748b',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  routeText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  dateText: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  resultCount: {
    fontSize: 12,
    color: '#2563eb',
    marginTop: 8,
    fontWeight: '500',
  },
  sortContainer: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
  },
  sortButtonActive: {
    backgroundColor: '#2563eb',
  },
  sortButtonText: {
    fontSize: 14,
    color: '#64748b',
    marginLeft: 6,
    fontWeight: '500',
  },
  sortButtonTextActive: {
    color: '#fff',
  },
  tripsList: {
    flex: 1,
    padding: 16,
  },
  tripCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tripHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  companyName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  badge: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    color: '#2563eb',
    fontWeight: '500',
  },
  tripTime: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  timeBlock: {
    flex: 1,
  },
  time: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  city: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
  },
  durationBlock: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  durationLine: {
    width: 40,
    height: 2,
    backgroundColor: '#e2e8f0',
    marginBottom: 4,
  },
  duration: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 4,
  },
  tripFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    paddingTop: 12,
  },
  amenitiesContainer: {
    flexDirection: 'row',
    flex: 1,
  },
  amenityBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 4,
  },
  amenityText: {
    fontSize: 10,
    color: '#64748b',
  },
  priceContainer: {
    alignItems: 'flex-end',
  },
  seatsText: {
    fontSize: 11,
    color: '#64748b',
    marginBottom: 2,
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563eb',
  },
});
