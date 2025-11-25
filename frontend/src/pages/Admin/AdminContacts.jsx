import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../../api/axios';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Badge } from '../../components/ui/badge';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

const AdminContacts = () => {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/admin');
      return;
    }

    axios.get('/api/admin/contacts')
      .then(res => setContacts(res.data))
      .catch(err => {
        console.error(err);
        toast.error('İletişim formları yüklenemedi');
      });
  }, [navigate]);

  const handleToggleHandled = async (id, currentStatus) => {
    try {
      await axios.patch(`/api/admin/contacts/${id}`, { handled: !currentStatus });
      setContacts(contacts.map(c => c.id === id ? { ...c, handled: !currentStatus } : c));
      toast.success('Durum güncellendi');
    } catch (error) {
      toast.error('Durum güncellenemedi');
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--brand-bg)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="outline" size="icon" onClick={() => navigate('/admin/dashboard')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--brand-heading)' }}>İletişim Formları</h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Gelen Mesajlar ({contacts.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <Table data-testid="admin-table">
              <TableHeader>
                <TableRow>
                  <TableHead>Tarih</TableHead>
                  <TableHead>Ad Soyad</TableHead>
                  <TableHead>Şirket</TableHead>
                  <TableHead>E-posta</TableHead>
                  <TableHead>Konu</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contacts.map((contact) => (
                  <TableRow key={contact.id}>
                    <TableCell>{new Date(contact.created_at).toLocaleDateString('tr-TR')}</TableCell>
                    <TableCell>{contact.name}</TableCell>
                    <TableCell>{contact.company || '-'}</TableCell>
                    <TableCell>{contact.email}</TableCell>
                    <TableCell>{contact.topic}</TableCell>
                    <TableCell>
                      {contact.handled ? (
                        <Badge className="bg-green-600">Tamamlandı</Badge>
                      ) : (
                        <Badge className="bg-yellow-600">Bekliyor</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleToggleHandled(contact.id, contact.handled)}
                      >
                        <CheckCircle className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminContacts;
