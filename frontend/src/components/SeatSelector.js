import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function SeatSelector({ occupiedSeats = [], onSeatSelect, selectedSeat }) {
  // Çift katlı otobüs: Alt kat 1-39, Üst kat 40-78
  // Her sıra: 2 koltuk | KORİDOR | 2 koltuk = 4 koltuk/sıra
  // Alt kat: 10 sıra (40 koltuk) - son sıra eksik olabilir
  // Üst kat: 10 sıra (40 koltuk) - son sıra eksik olabilir
  
  const getSeatStatus = (seatNumber) => {
    if (occupiedSeats.includes(seatNumber)) return 'occupied';
    if (selectedSeat === seatNumber) return 'selected';
    return 'available';
  };

  const getSeatColor = (status) => {
    switch (status) {
      case 'occupied':
        return 'bg-red-500/30 border-red-500 cursor-not-allowed text-red-200';
      case 'selected':
        return 'bg-primary border-primary text-primary-foreground animate-pulse';
      case 'available':
        return 'bg-green-500/30 border-green-500 hover:bg-green-500/50 cursor-pointer hover:scale-105';
      default:
        return 'bg-muted';
    }
  };

  const handleSeatClick = (seatNumber) => {
    if (!occupiedSeats.includes(seatNumber)) {
      onSeatSelect(seatNumber);
    }
  };

  // Gerçekçi otobüs düzeni: 2+2 (sol 2, koridor, sağ 2)
  const renderBusRow = (rowSeats) => {
    if (rowSeats.length < 4) {
      // Son sıra eksik koltuklar için
      const paddedSeats = [...rowSeats];
      while (paddedSeats.length < 4) {
        paddedSeats.push(null);
      }
      rowSeats = paddedSeats;
    }

    return (
      <div className="flex items-center justify-center gap-2 mb-3">
        {/* Sol pencere */}
        <div className="w-2 h-12 bg-blue-500/20 rounded-sm border-l-2 border-blue-500/50"></div>
        
        {/* Sol 2 koltuk */}
        <div className="flex gap-2">
          {[rowSeats[0], rowSeats[1]].map((seatNumber, idx) => {
            if (!seatNumber) return <div key={idx} className="w-14 h-12"></div>;
            const status = getSeatStatus(seatNumber);
            return (
              <button
                key={seatNumber}
                type="button"
                onClick={() => handleSeatClick(seatNumber)}
                disabled={status === 'occupied'}
                className={`
                  w-14 h-12 rounded-lg border-2 text-sm font-bold transition-all
                  ${getSeatColor(status)}
                  flex items-center justify-center
                `}
                data-testid={`seat-${seatNumber}`}
              >
                {seatNumber}
              </button>
            );
          })}
        </div>

        {/* Koridor */}
        <div className="w-8 h-12 flex items-center justify-center">
          <div className="w-1 h-full bg-gradient-to-b from-muted/50 to-transparent"></div>
        </div>

        {/* Sağ 2 koltuk */}
        <div className="flex gap-2">
          {[rowSeats[2], rowSeats[3]].map((seatNumber, idx) => {
            if (!seatNumber) return <div key={idx} className="w-14 h-12"></div>;
            const status = getSeatStatus(seatNumber);
            return (
              <button
                key={seatNumber}
                type="button"
                onClick={() => handleSeatClick(seatNumber)}
                disabled={status === 'occupied'}
                className={`
                  w-14 h-12 rounded-lg border-2 text-sm font-bold transition-all
                  ${getSeatColor(status)}
                  flex items-center justify-center
                `}
                data-testid={`seat-${seatNumber}`}
              >
                {seatNumber}
              </button>
            );
          })}
        </div>

        {/* Sağ pencere */}
        <div className="w-2 h-12 bg-blue-500/20 rounded-sm border-r-2 border-blue-500/50"></div>
      </div>
    );
  };

  // Koltukları 4'erli gruplara böl (2+2 düzen için)
  const createBusLayout = (startSeat, endSeat) => {
    const seats = [];
    for (let i = startSeat; i <= endSeat; i++) {
      seats.push(i);
    }
    
    const rows = [];
    for (let i = 0; i < seats.length; i += 4) {
      rows.push(seats.slice(i, i + 4));
    }
    return rows;
  };

  const lowerDeckRows = createBusLayout(1, 39);
  const upperDeckRows = createBusLayout(40, 78);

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
      <Card className="bg-gradient-to-b from-card to-muted/30">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                Alt Kat (1-39)
              </CardTitle>
              <CardDescription>Pencere kenarı koltukları mavi çizgi ile belirtilmiştir</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="bg-muted/20 rounded-lg p-4">
          {/* Şoför bölgesi */}
          <div className="flex justify-end mb-4 pr-8">
            <div className="bg-muted/50 border-2 border-dashed border-primary/30 rounded-lg p-2 text-xs text-muted-foreground">
              Şoför
            </div>
          </div>
          
          {lowerDeckRows.map((row, idx) => (
            <div key={`lower-${idx}`}>{renderBusRow(row)}</div>
          ))}
        </CardContent>
      </Card>

      {/* Üst Kat */}
      <Card className="bg-gradient-to-b from-card to-muted/30">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            Üst Kat (40-78)
          </CardTitle>
          <CardDescription>Merdiven girişinden sonraki koltuklar</CardDescription>
        </CardHeader>
        <CardContent className="bg-muted/20 rounded-lg p-4">
          {/* Merdiven girişi */}
          <div className="flex justify-center mb-4">
            <div className="bg-muted/50 border-2 border-dashed border-primary/30 rounded-lg p-2 text-xs text-muted-foreground">
              ↑ Merdiven
            </div>
          </div>
          
          {upperDeckRows.map((row, idx) => (
            <div key={`upper-${idx}`}>{renderBusRow(row)}</div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
