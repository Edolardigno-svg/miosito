import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import axios from 'axios';
import { Scissors, Plus, Pencil, Trash2, LogOut, TrendingUp, Package, Clock } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AdminServices = () => {
  const navigate = useNavigate();
  const { user, logout, getAuthHeaders } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editDialog, setEditDialog] = useState({ open: false, service: null });
  const [deleteDialog, setDeleteDialog] = useState({ open: false, serviceId: null });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration_minutes: 30,
    price: 0
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await axios.get(`${API}/services`);
      setServices(response.data);
    } catch (error) {
      toast.error('Errore nel caricamento dei servizi');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setFormData({
      name: '',
      description: '',
      duration_minutes: 30,
      price: 0
    });
    setEditDialog({ open: true, service: null });
  };

  const handleOpenEdit = (service) => {
    setFormData({
      name: service.name,
      description: service.description,
      duration_minutes: service.duration_minutes,
      price: service.price
    });
    setEditDialog({ open: true, service });
  };

  const handleSave = async () => {
    try {
      if (editDialog.service) {
        // Update
        await axios.put(
          `${API}/services/${editDialog.service.id}`,
          formData,
          { headers: getAuthHeaders() }
        );
        toast.success('Servizio aggiornato');
      } else {
        // Create
        await axios.post(
          `${API}/services`,
          formData,
          { headers: getAuthHeaders() }
        );
        toast.success('Servizio creato');
      }
      setEditDialog({ open: false, service: null });
      fetchServices();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Errore nel salvataggio');
    }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`${API}/services/${deleteDialog.serviceId}`, {
        headers: getAuthHeaders()
      });
      toast.success('Servizio eliminato');
      fetchServices();
    } catch (error) {
      toast.error('Errore nell'eliminazione');
    } finally {
      setDeleteDialog({ open: false, serviceId: null });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className=\"min-h-screen bg-background\">
      {/* Sidebar */}
      <aside className=\"fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-border hidden lg:block\">
        <div className=\"p-6\">
          <div className=\"flex items-center gap-3 mb-10\">
            <Scissors className=\"w-7 h-7 text-leather\" />
            <span className=\"font-heading text-xl font-semibold\">Admin</span>
          </div>

          <nav className=\"space-y-2\">
            <Link
              to=\"/admin\"
              className=\"nav-link flex items-center gap-3 px-4 py-3 rounded-sm text-muted-foreground hover:text-foreground\"
            >
              <TrendingUp className=\"w-5 h-5\" />
              <span>Dashboard</span>
            </Link>
            <Link
              to=\"/admin/services\"
              className=\"nav-link active flex items-center gap-3 px-4 py-3 rounded-sm\"
            >
              <Package className=\"w-5 h-5\" />
              <span>Servizi</span>
            </Link>
          </nav>
        </div>

        <div className=\"absolute bottom-0 left-0 right-0 p-6 border-t border-border\">
          <div className=\"flex items-center gap-3 mb-4\">
            <div className=\"w-10 h-10 rounded-full bg-leather/20 flex items-center justify-center\">
              <span className=\"text-leather font-semibold\">{user?.name?.[0]}</span>
            </div>
            <div className=\"flex-1 min-w-0\">
              <p className=\"font-medium truncate\">{user?.name}</p>
              <p className=\"text-sm text-muted-foreground truncate\">{user?.email}</p>
            </div>
          </div>
          <Button
            variant=\"ghost\"
            className=\"w-full justify-start text-muted-foreground\"
            onClick={handleLogout}
          >
            <LogOut className=\"w-4 h-4 mr-2\" />
            Esci
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className=\"fixed top-0 left-0 right-0 z-50 glass lg:hidden\">
        <div className=\"px-6 py-4 flex items-center justify-between\">
          <div className=\"flex items-center gap-3\">
            <Scissors className=\"w-6 h-6 text-leather\" />
            <span className=\"font-heading text-xl font-semibold\">Servizi</span>
          </div>
          <div className=\"flex items-center gap-2\">
            <Button
              variant=\"ghost\"
              size=\"sm\"
              onClick={() => navigate('/admin')}
            >
              <TrendingUp className=\"w-4 h-4\" />
            </Button>
            <Button
              variant=\"ghost\"
              size=\"sm\"
              onClick={handleLogout}
            >
              <LogOut className=\"w-4 h-4\" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className=\"lg:ml-64 pt-20 lg:pt-8 pb-12 px-6 lg:px-10\">
        <div className=\"max-w-4xl\">
          {/* Page Title */}
          <div className=\"flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8\">
            <div>
              <h1 className=\"font-heading text-3xl font-bold mb-2\">Gestione Servizi</h1>
              <p className=\"text-muted-foreground\">Aggiungi, modifica o elimina i servizi offerti</p>
            </div>
            <Button
              onClick={handleOpenCreate}
              className=\"btn-uppercase bg-leather hover:bg-leather/90\"
              data-testid=\"add-service-btn\"
            >
              <Plus className=\"w-4 h-4 mr-2\" />
              Nuovo Servizio
            </Button>
          </div>

          {/* Services Grid */}
          {loading ? (
            <div className=\"flex justify-center py-12\">
              <div className=\"w-8 h-8 border-2 border-leather border-t-transparent rounded-full animate-spin\"></div>
            </div>
          ) : services.length === 0 ? (
            <Card className=\"bg-card border-border\">
              <CardContent className=\"py-12 text-center\">
                <Package className=\"w-12 h-12 text-muted-foreground mx-auto mb-4\" />
                <p className=\"text-muted-foreground mb-4\">
                  Nessun servizio disponibile
                </p>
                <Button
                  onClick={handleOpenCreate}
                  variant=\"outline\"
                  className=\"btn-uppercase\"
                >
                  Aggiungi il primo servizio
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className=\"grid sm:grid-cols-2 gap-6\">
              {services.map((service) => (
                <Card 
                  key={service.id} 
                  className=\"bg-card border-border card-hover\"
                  data-testid={`service-card-${service.id}`}
                >
                  <CardContent className=\"p-6\">
                    <div className=\"flex items-start justify-between mb-4\">
                      <div>
                        <h3 className=\"font-heading text-lg font-semibold mb-1\">
                          {service.name}
                        </h3>
                        <p className=\"text-muted-foreground text-sm\">
                          {service.description}
                        </p>
                      </div>
                      <span className=\"text-xl font-bold text-leather\">
                        €{service.price}
                      </span>
                    </div>
                    
                    <div className=\"flex items-center justify-between\">
                      <div className=\"flex items-center gap-2 text-muted-foreground text-sm\">
                        <Clock className=\"w-4 h-4\" />
                        <span>{service.duration_minutes} min</span>
                      </div>
                      
                      <div className=\"flex items-center gap-2\">
                        <Button
                          variant=\"ghost\"
                          size=\"sm\"
                          onClick={() => handleOpenEdit(service)}
                          data-testid={`edit-service-${service.id}`}
                        >
                          <Pencil className=\"w-4 h-4\" />
                        </Button>
                        <Button
                          variant=\"ghost\"
                          size=\"sm\"
                          onClick={() => setDeleteDialog({ open: true, serviceId: service.id })}
                          className=\"text-muted-foreground hover:text-destructive\"
                          data-testid={`delete-service-${service.id}`}
                        >
                          <Trash2 className=\"w-4 h-4\" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Edit/Create Dialog */}
      <Dialog open={editDialog.open} onOpenChange={(open) => setEditDialog({ ...editDialog, open })}>
        <DialogContent className=\"bg-card border-border\">
          <DialogHeader>
            <DialogTitle className=\"font-heading\">
              {editDialog.service ? 'Modifica Servizio' : 'Nuovo Servizio'}
            </DialogTitle>
            <DialogDescription>
              {editDialog.service 
                ? 'Modifica i dettagli del servizio'
                : 'Inserisci i dettagli del nuovo servizio'
              }
            </DialogDescription>
          </DialogHeader>

          <div className=\"space-y-4 py-4\">
            <div className=\"space-y-2\">
              <Label htmlFor=\"name\">Nome</Label>
              <Input
                id=\"name\"
                data-testid=\"service-name-input\"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder=\"Es. Taglio Capelli\"
                className=\"bg-background\"
              />
            </div>
            <div className=\"space-y-2\">
              <Label htmlFor=\"description\">Descrizione</Label>
              <Textarea
                id=\"description\"
                data-testid=\"service-description-input\"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder=\"Breve descrizione del servizio\"
                className=\"bg-background resize-none\"
                rows={3}
              />
            </div>
            <div className=\"grid grid-cols-2 gap-4\">
              <div className=\"space-y-2\">
                <Label htmlFor=\"duration\">Durata (min)</Label>
                <Input
                  id=\"duration\"
                  type=\"number\"
                  data-testid=\"service-duration-input\"
                  value={formData.duration_minutes}
                  onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) || 0 })}
                  className=\"bg-background\"
                />
              </div>
              <div className=\"space-y-2\">
                <Label htmlFor=\"price\">Prezzo (€)</Label>
                <Input
                  id=\"price\"
                  type=\"number\"
                  step=\"0.01\"
                  data-testid=\"service-price-input\"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  className=\"bg-background\"
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant=\"outline\"
              onClick={() => setEditDialog({ open: false, service: null })}
              className=\"btn-uppercase\"
            >
              Annulla
            </Button>
            <Button
              onClick={handleSave}
              className=\"btn-uppercase bg-leather hover:bg-leather/90\"
              data-testid=\"save-service-btn\"
            >
              {editDialog.service ? 'Salva' : 'Crea'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}>
        <AlertDialogContent className=\"bg-card border-border\">
          <AlertDialogHeader>
            <AlertDialogTitle className=\"font-heading\">Elimina servizio</AlertDialogTitle>
            <AlertDialogDescription>
              Sei sicuro di voler eliminare questo servizio? L'azione non può essere annullata.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className=\"btn-uppercase\">Annulla</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              className=\"btn-uppercase bg-destructive hover:bg-destructive/90\"
              data-testid=\"confirm-delete-service-btn\"
            >
              Elimina
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminServices;