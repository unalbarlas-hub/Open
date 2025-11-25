import { QRCodeSVG } from 'qrcode.react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, Plane } from 'lucide-react';

export default function BoardingPass({ ticket, route }) {
  const handleDownload = () => {
    // Basit PDF/print fonksiyonu
    window.print();
  };

  if (!ticket || !route) return null;

  return (
    <Card className="max-w-md mx-auto bg-gradient-to-br from-card to-muted border-2 border-primary/50" data-testid="boarding-pass">
      <CardContent className="p-6 space-y-6">
        {/* Header */}
        <div className="text-center border-b border-border pb-4">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Plane className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold text-white">Abilet</h2>
          </div>
          <p className="text-sm text-muted-foreground">Biniş Kartı / Boarding Pass</p>
        </div>

        {/* Route Info */}
        <div className="flex justify-between items-center">
          <div className="text-center">
            <p className="text-3xl font-bold text-primary">{route.from_city}</p>
            <p className="text-xs text-muted-foreground">Kalkış</p>
          </div>
          <div className="flex-1 mx-4 border-t-2 border-dashed border-primary/30 relative">
            <Plane className="w-4 h-4 text-primary absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-card" />
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-primary">{route.to_city}</p>
            <p className="text-xs text-muted-foreground">Varış</p>
          </div>
        </div>

        {/* Passenger Info */}
        <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
          <div>
            <p className="text-xs text-muted-foreground">Yolcu</p>
            <p className="font-semibold text-white">{ticket.passenger_name}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Koltuk</p>
            <p className="font-semibold text-white text-2xl">{ticket.seat_number}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Bilet No</p>
            <p className="font-semibold text-white text-xs">{ticket.ticket_number}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Rota Ref</p>
            <p className="font-semibold text-white text-xs">{ticket.route_reference_number}</p>
          </div>
        </div>

        {/* QR Code */}
        <div className="bg-white p-4 rounded-lg flex justify-center" data-testid="qr-code-container">
          <QRCodeSVG
            value={ticket.ticket_number}
            size={200}
            level="H"
            includeMargin={true}
          />
        </div>

        <div className="text-center text-xs text-muted-foreground">
          QR kodu göstererek binişe gelecek
        </div>

        {/* Download Button */}
        <Button onClick={handleDownload} className="w-full" variant="outline" data-testid="download-boarding-pass">
          <Download className="w-4 h-4 mr-2" />
          Biniş Kartını Yazdır
        </Button>

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground pt-4 border-t border-border">
          <p>Bu bilet dijitaldir. Yazdırmanız gerekmez.</p>
          <p className="mt-1">Lütfen binişten önce QR kodunuzu hazır bulundurun.</p>
        </div>
      </CardContent>
    </Card>
  );
}
