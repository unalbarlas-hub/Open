import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Building2, TrendingUp, Lightbulb, Loader2 } from 'lucide-react';
import Layout from '@/components/Layout';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function CompanyManagement({ user, onLogout }) {
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [company, setCompany] = useState(null);
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [insightLoading, setInsightLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const savedPlayer = localStorage.getItem('currentPlayer');
      if (!savedPlayer) {
        toast.error('Oyuncu seçin');
        return;
      }

      const player = JSON.parse(savedPlayer);
      setCurrentPlayer(player);

      if (player.role !== 'owner') {
        toast.info('Sadece şirket sahipleri bu sayfayı görebilir');
        return;
      }

      const companiesResponse = await axios.get(`${API}/companies/my`);
      const myCompany = companiesResponse.data.find(
        (c) => c.owner_player_id === player.id
      );

      setCompany(myCompany);
    } catch (error) {
      toast.error('Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const getAIInsight = async () => {
    if (!company) return;

    setInsightLoading(true);
    try {
      const response = await axios.post(`${API}/ai/business-insight`, {
        company_id: company.id,
        focus_area: 'general',
      });
      setInsight(response.data.insights);
      toast.success('AI önerileri alındı!');
    } catch (error) {
      toast.error('AI önerileri alınamadı');
    } finally {
      setInsightLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout user={user} onLogout={onLogout}>
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!company) {
    return (
      <Layout user={user} onLogout={onLogout}>
        <div className="p-8 text-center">
          <p className="text-muted-foreground">Şirket bulunamadı veya yetkiniz yok.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout user={user} onLogout={onLogout} currentPlayer={currentPlayer}>
      <div className="p-4 sm:p-6 lg:p-8 space-y-6" data-testid="company-management-page">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-white" data-testid="page-title">
            Şirket Yönetimi
          </h1>
          <p className="text-muted-foreground mt-1">Şirketinizi yönetin ve büyütün</p>
        </div>

        {/* Company Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="stat-card" data-testid="company-info-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Şirket Adı</p>
                  <p className="text-xl font-bold text-white mt-1" data-testid="company-name">{company.name}</p>
                </div>
                <Building2 className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="stat-card" data-testid="company-balance-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Bakiye</p>
                  <p className="text-xl font-bold text-white mt-1" data-testid="company-balance">
                    {company.balance.toLocaleString('tr-TR')} ₺
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-400" />
              </div>
            </CardContent>
          </Card>

          <Card className="stat-card" data-testid="company-revenue-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Toplam Gelir</p>
                  <p className="text-xl font-bold text-white mt-1" data-testid="company-revenue">
                    {company.total_revenue.toLocaleString('tr-TR')} ₺
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-secondary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Insights */}
        <Card data-testid="ai-insights-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-primary" />
              AI İş Önerileri
            </CardTitle>
            <CardDescription>
              Claude AI ile işletmeniz için akıllı öneriler alın
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={getAIInsight}
              disabled={insightLoading}
              data-testid="get-ai-insight-btn"
              className="w-full sm:w-auto"
            >
              {insightLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Öneriler alınıyor...
                </>
              ) : (
                <>
                  <Lightbulb className="w-4 h-4 mr-2" />
                  AI Önerileri Al
                </>
              )}
            </Button>

            {insight && (
              <div
                className="bg-muted/50 p-4 rounded-lg border border-border"
                data-testid="ai-insight-content"
              >
                <p className="text-sm whitespace-pre-wrap">{insight}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}