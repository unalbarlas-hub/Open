import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function SeatSelector({ occupiedSeats = [], onSeatSelect, selectedSeat }) {
  // Çift katlı otobüs: Alt kat 1-39, Üst kat 40-78
  const lowerDeckSeats = Array.from({ length: 39 }, (_, i) => i + 1);
  const upperDeckSeats = Array.from({ length: 39 }, (_, i) => i + 40);

  const getSeatStatus = (seatNumber) => {
    if (occupiedSeats.includes(seatNumber)) return 'occupied';
    if (selectedSeat === seatNumber) return 'selected';
    return 'available';
  };

  const getSeatColor = (status) => {
    switch (status) {
      case 'occupied':
        return 'bg-red-500/30 border-red-500 cursor-not-allowed';
      case 'selected':
        return 'bg-primary border-primary text-primary-foreground';
      case 'available':
        return 'bg-green-500/30 border-green-500 hover:bg-green-500/50 cursor-pointer';
      default:
        return 'bg-muted';
    }
  };

  const handleSeatClick = (seatNumber) => {
    if (!occupiedSeats.includes(seatNumber)) {
      onSeatSelect(seatNumber);
    }
  };

  const renderSeatRow = (seats) => {
    return (
      <div className="grid grid-cols-4 gap-2 mb-2">
        {seats.map((seatNumber) => {
          const status = getSeatStatus(seatNumber);
          return (
            <button
              key={seatNumber}
              type="button"
              onClick={() => handleSeatClick(seatNumber)}
              disabled={status === 'occupied'}
              className={`
                h-10 rounded border-2 text-sm font-semibold transition-all
                ${getSeatColor(status)}
              `}
              data-testid={`seat-${seatNumber}`}
            >
              {seatNumber}
            </button>
          );
        })}
      </div>
    );
  };

  // Her satırda 4 koltuk (2+2 düzen)
  const chunkSeats = (seats, size = 4) => {
    const chunks = [];
    for (let i = 0; i < seats.length; i += size) {
      chunks.push(seats.slice(i, i + size));
    }
    return chunks;
  };

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex gap-4 justify-center text-sm">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-green-500/30 border-2 border-green-500 rounded"></div>
          <span>Boş</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-primary border-2 border-primary rounded"></div>
          <span>Seçili</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-red-500/30 border-2 border-red-500 rounded"></div>
          <span>Dolu</span>
        </div>
      </div>

      {/* Alt Kat */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Alt Kat (1-39)</CardTitle>
          <CardDescription>Koltuk seçmek için tıklayın</CardDescription>
        </CardHeader>
        <CardContent>
          {chunkSeats(lowerDeckSeats).map((row, idx) => (
            <div key={`lower-${idx}`}>{renderSeatRow(row)}</div>
          ))}
        </CardContent>
      </Card>

      {/* Üst Kat */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Üst Kat (40-78)</CardTitle>
          <CardDescription>Koltuk seçmek için tıklayın</CardDescription>
        </CardHeader>
        <CardContent>
          {chunkSeats(upperDeckSeats).map((row, idx) => (
            <div key={`upper-${idx}`}>{renderSeatRow(row)}</div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
