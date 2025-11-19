import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { tripService, bookingService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const { width } = Dimensions.get('window');
const SEAT_SIZE = (width - 100) / 4;

interface Seat {
  number: number;
  status: string;
  gender: string | null;
  row: number;
  col: number;
}

export default function TripDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { isAuthenticated, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    loadSeats();
  }, []);

  const loadSeats = async () => {
    try {
      setLoading(true);
      const data = await tripService.getTripSeats(params.id as string);
      setSeats(data.seats);
    } catch (error: any) {
      Alert.alert('Hata', 'Koltuklar yüklenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const toggleSeat = (seatNumber: number) => {
    const seat = seats.find((s) => s.number === seatNumber);
    if (!seat || seat.status === 'occupied') return;

    if (selectedSeats.includes(seatNumber)) {
      setSelectedSeats(selectedSeats.filter((s) => s !== seatNumber));
    } else {
      setSelectedSeats([...selectedSeats, seatNumber]);
    }
  };

  const handleBooking = async () => {
    if (!isAuthenticated) {
      Alert.alert('Giriş Gerekli', 'Bilet almak için giriş yapmalısınız', [
        { text: 'İptal', style: 'cancel' },
        { text: 'Giriş Yap', onPress: () => router.push('/auth/login') },
      ]);
      return;
    }

    if (selectedSeats.length === 0) {
      Alert.alert('Koltuk Seçin', 'Lütfen en az bir koltuk seçin');
      return;
    }

    Alert.prompt(
      'Yolcu Bilgileri',
      'Yolcu adı ve telefon',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Devam',
          onPress: async (input) => {
            if (!input) return;
            
            try {
              setBooking(true);
              await bookingService.createBooking({
                trip_id: params.id as string,
                user_id: user?.id,
                passenger_name: user?.full_name || 'Yolcu',
                passenger_phone: user?.phone || input,
                passenger_email: user?.email,
                seat_numbers: selectedSeats,
                total_price: selectedSeats.length * 350,
              });
              
              Alert.alert('Başarılı!', 'Biletiniz başarıyla oluşturuldu', [
                { text: 'Tamam', onPress: () => router.back() },
              ]);
            } catch (error: any) {
              Alert.alert('Hata', error.message || 'Rezervasyon başarısız');
            } finally {
              setBooking(false);
            }
          },
        },
      ],
      'plain-text'
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>Koltuklar yükleniyor...</Text>
      </View>
    );
  }

  const renderSeat = (seat: Seat) => {
    const isSelected = selectedSeats.includes(seat.number);
    const isOccupied = seat.status === 'occupied';

    return (
      <TouchableOpacity
        key={seat.number}
        style={[
          styles.seat,
          isOccupied && styles.seatOccupied,
          isSelected && styles.seatSelected,
        ]}
        onPress={() => toggleSeat(seat.number)}
        disabled={isOccupied}
      >
        <Ionicons
          name="person"
          size={20}
          color={isOccupied ? '#cbd5e1' : isSelected ? '#fff' : '#64748b'}
        />
        <Text
          style={[
            styles.seatNumber,
            isOccupied && styles.seatNumberOccupied,
            isSelected && styles.seatNumberSelected,
          ]}
        >
          {seat.number}
        </Text>
      </TouchableOpacity>
    );
  };

  const groupedSeats: { [key: number]: Seat[] } = {};
  seats.forEach((seat) => {
    if (!groupedSeats[seat.row]) {
      groupedSeats[seat.row] = [];
    }
    groupedSeats[seat.row].push(seat);
  });

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Legend */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, styles.legendAvailable]} />
            <Text style={styles.legendText}>Boş</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, styles.legendSelected]} />
            <Text style={styles.legendText}>Seçili</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, styles.legendOccupied]} />
            <Text style={styles.legendText}>Dolu</Text>
          </View>
        </View>

        {/* Bus Layout */}
        <View style={styles.busContainer}>
          {/* Driver */}
          <View style={styles.driverSection}>
            <View style={styles.driver}>
              <Ionicons name="person" size={24} color="#2563eb" />
            </View>
            <Text style={styles.driverText}>Şoför</Text>
          </View>

          {/* Seats */}
          <View style={styles.seatsContainer}>
            {Object.keys(groupedSeats).map((rowKey) => {
              const row = parseInt(rowKey);
              const rowSeats = groupedSeats[row];
              
              return (
                <View key={row} style={styles.seatRow}>
                  {rowSeats.map((seat) => renderSeat(seat))}
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.priceInfo}>
          <Text style={styles.selectedCount}>
            {selectedSeats.length} koltuk seçildi
          </Text>
          <Text style={styles.totalPrice}>
            {(selectedSeats.length * 350).toFixed(0)} ₺
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.bookButton,
            (selectedSeats.length === 0 || booking) && styles.bookButtonDisabled,
          ]}
          onPress={handleBooking}
          disabled={selectedSeats.length === 0 || booking}
        >
          {booking ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.bookButtonText}>Devam Et</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </>
          )}
        </TouchableOpacity>
      </View>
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
  content: {
    flex: 1,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
  },
  legendBox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    marginRight: 6,
  },
  legendAvailable: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  legendSelected: {
    backgroundColor: '#2563eb',
  },
  legendOccupied: {
    backgroundColor: '#cbd5e1',
  },
  legendText: {
    fontSize: 12,
    color: '#64748b',
  },
  busContainer: {
    backgroundColor: '#fff',
    margin: 20,
    padding: 20,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  driverSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  driver: {
    backgroundColor: '#eff6ff',
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  driverText: {
    fontSize: 12,
    color: '#64748b',
  },
  seatsContainer: {
    alignItems: 'center',
  },
  seatRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 12,
  },
  seat: {
    width: SEAT_SIZE,
    height: SEAT_SIZE,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  seatOccupied: {
    backgroundColor: '#cbd5e1',
    borderColor: '#94a3b8',
  },
  seatSelected: {
    backgroundColor: '#2563eb',
    borderColor: '#1d4ed8',
  },
  seatNumber: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
    marginTop: 2,
  },
  seatNumberOccupied: {
    color: '#94a3b8',
  },
  seatNumberSelected: {
    color: '#fff',
  },
  bottomBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    alignItems: 'center',
  },
  priceInfo: {
    flex: 1,
  },
  selectedCount: {
    fontSize: 12,
    color: '#64748b',
  },
  totalPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a',
    marginTop: 2,
  },
  bookButton: {
    backgroundColor: '#2563eb',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  bookButtonDisabled: {
    opacity: 0.5,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
});
