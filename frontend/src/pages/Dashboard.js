import { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { Bus, TrendingUp, Ticket, DollarSign, LogOut, Building2, Map, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import CreatePlayerDialog from '@/components/CreatePlayerDialog';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Dashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [players, setPlayers] = useState([]);
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreatePlayer, setShowCreatePlayer] = useState(false);

  useEffect(() => {
    loadPlayers();
  }, []);

  useEffect(() => {
    if (currentPlayer) {
      loadStats();
      localStorage.setItem('currentPlayer', JSON.stringify(currentPlayer));
    }
  }, [currentPlayer]);

  const loadPlayers = async () => {
    try {
      const response = await axios.get(`${API}/players/me`);
      setPlayers(response.data);

      // Try to restore saved player or use first
      const saved = localStorage.getItem('currentPlayer');
      if (saved) {
        const savedPlayer = JSON.parse(saved);
        const foundPlayer = response.data.find(p => p.id === savedPlayer.id);
        if (foundPlayer) {
          setCurrentPlayer(foundPlayer);
        } else if (response.data.length > 0) {
          setCurrentPlayer(response.data[0]);
        }
      } else if (response.data.length > 0) {
        setCurrentPlayer(response.data[0]);
      }

      if (response.data.length === 0) {
        setShowCreatePlayer(true);
      }
    } catch (error) {
      toast.error('Oyuncular yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    if (!currentPlayer) return;

    try {
      const response = await axios.get(`${API}/stats/dashboard/${currentPlayer.id}`);
      setStats(response.data);
    } catch (error) {
      console.error('Stats error:', error);
    }
  };

  const handlePlayerCreated = () => {
    setShowCreatePlayer(false);
    loadPlayers();
  };

  if (loading) {
    return (
      <Layout user={user} onLogout={onLogout}>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-2xl font-bold text-primary">Yükleniyor...</div>
        </div>
      </Layout>
    );
  }

  if (players.length === 0) {
    return (
      <Layout user={user} onLogout={onLogout}>
        <div className="min-h-screen flex items-center justify-center p-4">
          <Card className="max-w-md w-full">
            <CardHeader>
              <CardTitle>Oyuncu Profili Oluştur</CardTitle>
              <CardDescription>Oyuna başlamak için bir oyuncu profili oluşturun</CardDescription>
            </CardHeader>
            <CardContent>
              <CreatePlayerDialog
                open={showCreatePlayer}
                onOpenChange={setShowCreatePlayer}
                onSuccess={handlePlayerCreated}
              />
              <Button onClick={() => setShowCreatePlayer(true)} className="w-full" data-testid="create-player-btn">
                Profil Oluştur
              </Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  const xpProgress = currentPlayer
    ? (currentPlayer.xp / (currentPlayer.level * 1000)) * 100
    : 0;

  return (
    <Layout user={user} onLogout={onLogout} currentPlayer={currentPlayer}>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="dashboard-page">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white" data-testid="dashboard-title">
              Kontrol Paneli
            </h1>
            <p className="text-muted-foreground mt-1">Hoş geldin, {currentPlayer?.company_name}!</p>
          </div>

          {players.length > 1 && (
            <Select
              value={currentPlayer?.id}
              onValueChange={(id) => {
                const player = players.find((p) => p.id === id);
                setCurrentPlayer(player);
              }}
              data-testid="player-selector"
            >
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Oyuncu seç" />
              </SelectTrigger>
              <SelectContent>
                {players.map((player) => (
                  <SelectItem key={player.id} value={player.id} data-testid={`player-option-${player.id}`}>
                    {player.company_name} ({player.role})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Player Level Card */}
        <Card className="bg-gradient-to-br from-primary/20 to-secondary/20 border-primary/50" data-testid="level-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-2xl font-bold text-white" data-testid="player-level">Seviye {currentPlayer?.level}</h3>
                <p className="text-sm text-muted-foreground">{currentPlayer?.role === 'owner' ? 'Şirket Sahibi' : currentPlayer?.role === 'accountant' ? 'Muhasebeci' : currentPlayer?.role === 'ticketer' ? 'Biletiçi' : 'Şoför'}</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold text-white" data-testid="player-xp">{currentPlayer?.xp} XP</p>
                <p className="text-sm text-muted-foreground">Sonraki seviye: {currentPlayer?.level * 1000} XP</p>
              </div>
            </div>
            <Progress value={xpProgress} className="h-3" data-testid="xp-progress-bar" />
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="stat-card" data-testid="balance-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Bakiyeniz</p>
                  <p className="text-2xl font-bold text-white mt-1" data-testid="player-balance">
                    {currentPlayer?.balance?.toLocaleString('tr-TR')} ₺
                  </p>
                </div>
                <div className="p-3 bg-primary/20 rounded-lg">
                  <DollarSign className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="stat-card" data-testid="company-balance-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Şirket Bakiyesi</p>
                  <p className="text-2xl font-bold text-white mt-1" data-testid="company-balance">
                    {stats?.company?.balance?.toLocaleString('tr-TR') || '0'} ₺
                  </p>
                </div>
                <div className="p-3 bg-secondary/20 rounded-lg">
                  <Building2 className="w-6 h-6 text-secondary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="stat-card" data-testid="tickets-sold-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Satılan Biletler</p>
                  <p className="text-2xl font-bold text-white mt-1" data-testid="tickets-sold">
                    {stats?.total_tickets_sold || 0}
                  </p>
                </div>
                <div className="p-3 bg-green-500/20 rounded-lg">
                  <Ticket className="w-6 h-6 text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="stat-card" data-testid="total-sales-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Toplam Satış</p>
                  <p className="text-2xl font-bold text-white mt-1" data-testid="total-sales">
                    {stats?.total_sales?.toLocaleString('tr-TR') || '0'} ₺
                  </p>
                </div>
                <div className="p-3 bg-orange-500/20 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-orange-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card data-testid="quick-actions-card">
          <CardHeader>
            <CardTitle>Hızlı İşlemler</CardTitle>
            <CardDescription>Sık kullanılan işlemler</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button
                variant="outline"
                className="h-24 flex-col gap-2"
                onClick={() => navigate('/tickets')}
                data-testid="sell-ticket-btn"
              >
                <Ticket className="w-6 h-6" />
                <span>Bilet Sat</span>
              </Button>
              <Button
                variant="outline"
                className="h-24 flex-col gap-2"
                onClick={() => navigate('/buses')}
                data-testid="manage-buses-btn"
              >
                <Bus className="w-6 h-6" />
                <span>Otobüsler</span>
              </Button>
              <Button
                variant="outline"
                className="h-24 flex-col gap-2"
                onClick={() => navigate('/routes')}
                data-testid="manage-routes-btn"
              >
                <Map className="w-6 h-6" />
                <span>Rotalar</span>
              </Button>
              <Button
                variant="outline"
                className="h-24 flex-col gap-2"
                onClick={() => navigate('/company')}
                data-testid="company-management-btn"
              >
                <Target className="w-6 h-6" />
                <span>Şirket Yönetimi</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}