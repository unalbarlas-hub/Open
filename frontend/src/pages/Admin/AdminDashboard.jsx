import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../../api/axios';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { FileText, Users, Briefcase, MessageSquare, Package, Building } from 'lucide-react';
import { toast } from 'sonner';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    contacts: 0,
    solutions: 0,
    sectors: 0,
    careers: 0,
    references: 0
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/admin');
      return;
    }

    const fetchStats = async () => {
      try {
        const [contacts, solutions, sectors, careers, references] = await Promise.all([
          axios.get('/api/admin/contacts'),
          axios.get('/api/solutions?published=false'),
          axios.get('/api/sectors?published=false'),
          axios.get('/api/careers?published=false'),
          axios.get('/api/references?published=false')
        ]);
        setStats({
          contacts: contacts.data.length,
          solutions: solutions.data.length,
          sectors: sectors.data.length,
          careers: careers.data.length,
          references: references.data.length
        });
      } catch (error) {
        console.error('Stats fetch error:', error);
      }
    };

    fetchStats();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Çıkış başarılı!');
    navigate('/admin');
  };

  const statCards = [
    { icon: MessageSquare, title: 'İletişim Formları', count: stats.contacts, link: '/admin/contacts', color: 'text-blue-600' },
    { icon: Package, title: 'Çözümler', count: stats.solutions, link: '/admin/solutions', color: 'text-green-600' },
    { icon: Building, title: 'Sektörler', count: stats.sectors, link: '/admin/sectors', color: 'text-purple-600' },
    { icon: Briefcase, title: 'Kariyer İlanları', count: stats.careers, link: '/admin/careers', color: 'text-orange-600' },
    { icon: Users, title: 'Referanslar', count: stats.references, link: '/admin/references', color: 'text-red-600' }
  ];

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--brand-bg)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: 'var(--brand-heading)' }}>Admin Paneli</h1>
            <p className="text-sm" style={{ color: 'var(--brand-body)' }}>Atlas Yazılım Yönetim Sistemi</p>
          </div>
          <Button onClick={handleLogout} variant="outline">Çıkış Yap</Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
          {statCards.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <Card key={idx} className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate(stat.link)}>
                <CardHeader className="pb-3">
                  <CardDescription className="flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${stat.color}`} />
                    {stat.title}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold" style={{ color: 'var(--brand-heading)' }}>{stat.count}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Hızlı İşlemler</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button onClick={() => navigate('/admin/solutions')} className="w-full">Çözümleri Yönet</Button>
              <Button onClick={() => navigate('/admin/sectors')} className="w-full">Sektörleri Yönet</Button>
              <Button onClick={() => navigate('/admin/careers')} className="w-full">Kariyer İlanları</Button>
              <Button onClick={() => navigate('/admin/contacts')} className="w-full">İletişim Formları</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboard;
