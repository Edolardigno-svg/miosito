import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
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
import { format, parseISO } from 'date-fns';
import { it } from 'date-fns/locale';
import { 
  Scissors, CalendarDays, Users, DollarSign, 
  TrendingUp, LogOut, Package, X, Filter
} from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, logout, getAuthHeaders } = useAuth();
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState(null);
  const [cancelDialog, setCancelDialog] = useState({ open: false, bookingId: null });

  useEffect(() => {
    fetchData();
  }, [dateFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, bookingsRes] = await Promise.all([
        axios.get(`${API}/admin/stats`, { headers: getAuthHeaders() }),
        axios.get(`${API}/admin/bookings`, {
          headers: getAuthHeaders(),
          params: dateFilter ? { date_filter: format(dateFilter, 'yyyy-MM-dd') } : {}
        })
      ]);
      setStats(statsRes.data);
      setBookings(bookingsRes.data);
    } catch (error) {
      toast.error('Errore nel caricamento dei dati');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    try {
      await axios.delete(`${API}/bookings/${cancelDialog.bookingId}`, {
        headers: getAuthHeaders()
      });
      toast.success('Prenotazione cancellata');
      fetchData();
    } catch (error) {
      toast.error('Errore nella cancellazione');
    } finally {
      setCancelDialog({ open: false, bookingId: null });
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const clearFilter = () => {
    setDateFilter(null);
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
              className=\"nav-link active flex items-center gap-3 px-4 py-3 rounded-sm\"
            >
              <TrendingUp className=\"w-5 h-5\" />
              <span>Dashboard</span>
            </Link>
            <Link
              to=\"/admin/services\"
              className=\"nav-link flex items-center gap-3 px-4 py-3 rounded-sm text-muted-foreground hover:text-foreground\"
              data-testid=\"admin-services-link\"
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
            data-testid=\"admin-logout-btn\"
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
            <span className=\"font-heading text-xl font-semibold\">Admin</span>
          </div>
          <div className=\"flex items-center gap-2\">
            <Button
              variant=\"ghost\"
              size=\"sm\"
              onClick={() => navigate('/admin/services')}
            >
              <Package className=\"w-4 h-4\" />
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
        <div className=\"max-w-6xl\">
          {/* Page Title */}
          <div className=\"mb-8\">
            <h1 className=\"font-heading text-3xl font-bold mb-2\">Dashboard</h1>
            <p className=\"text-muted-foreground\">Panoramica delle prenotazioni</p>
          </div>

          {/* Stats Grid */}
          {stats && (
            <div className=\"grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10\">
              <Card className=\"bg-card border-border\">
                <CardContent className=\"pt-6\">
                  <div className=\"flex items-center justify-between mb-2\">
                    <CalendarDays className=\"w-8 h-8 text-leather\" />
                    <span className=\"text-3xl font-bold\">{stats.today_bookings}</span>
                  </div>
                  <p className=\"text-sm text-muted-foreground\">Prenotazioni oggi</p>
                </CardContent>
              </Card>

              <Card className=\"bg-card border-border\">
                <CardContent className=\"pt-6\">
                  <div className=\"flex items-center justify-between mb-2\">
                    <TrendingUp className=\"w-8 h-8 text-green-500\" />
                    <span className=\"text-3xl font-bold\">{stats.total_bookings}</span>
                  </div>
                  <p className=\"text-sm text-muted-foreground\">Prenotazioni totali</p>
                </CardContent>
              </Card>

              <Card className=\"bg-card border-border\">
                <CardContent className=\"pt-6\">
                  <div className=\"flex items-center justify-between mb-2\">
                    <Users className=\"w-8 h-8 text-blue-500\" />
                    <span className=\"text-3xl font-bold\">{stats.total_users}</span>
                  </div>
                  <p className=\"text-sm text-muted-foreground\">Clienti registrati</p>
                </CardContent>
              </Card>

              <Card className=\"bg-card border-border\">
                <CardContent className=\"pt-6\">
                  <div className=\"flex items-center justify-between mb-2\">
                    <DollarSign className=\"w-8 h-8 text-yellow-500\" />
                    <span className=\"text-3xl font-bold\">€{stats.total_revenue?.toFixed(0) || 0}</span>
                  </div>
                  <p className=\"text-sm text-muted-foreground\">Ricavi totali</p>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Bookings Section */}
          <section>
            <div className=\"flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6\">
              <h2 className=\"font-heading text-xl font-semibold\">Prenotazioni</h2>
              
              <div className=\"flex items-center gap-2\">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button 
                      variant=\"outline\" 
                      className=\"btn-uppercase text-xs\"
                      data-testid=\"date-filter-btn\"
                    >
                      <Filter className=\"w-4 h-4 mr-2\" />
                      {dateFilter ? format(dateFilter, 'd MMM', { locale: it }) : 'Filtra per data'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className=\"w-auto p-0 bg-card border-border\" align=\"end\">
                    <Calendar
                      mode=\"single\"
                      selected={dateFilter}
                      onSelect={setDateFilter}
                      locale={it}
                    />
                  </PopoverContent>
                </Popover>
                
                {dateFilter && (
                  <Button 
                    variant=\"ghost\" 
                    size=\"icon\"
                    onClick={clearFilter}
                    data-testid=\"clear-filter-btn\"
                  >
                    <X className=\"w-4 h-4\" />
                  </Button>
                )}
              </div>
            </div>

            {loading ? (
              <div className=\"flex justify-center py-12\">
                <div className=\"w-8 h-8 border-2 border-leather border-t-transparent rounded-full animate-spin\"></div>
              </div>
            ) : bookings.length === 0 ? (
              <Card className=\"bg-card border-border\">
                <CardContent className=\"py-12 text-center\">
                  <CalendarDays className=\"w-12 h-12 text-muted-foreground mx-auto mb-4\" />
                  <p className=\"text-muted-foreground\">
                    {dateFilter 
                      ? `Nessuna prenotazione per ${format(dateFilter, 'd MMMM', { locale: it })}`
                      : 'Nessuna prenotazione trovata'
                    }
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className=\"overflow-x-auto\">
                <table className=\"data-table w-full\">
                  <thead>
                    <tr className=\"border-b border-border\">
                      <th className=\"text-left py-4 px-4\">Cliente</th>
                      <th className=\"text-left py-4 px-4\">Data</th>
                      <th className=\"text-left py-4 px-4\">Ora</th>
                      <th className=\"text-left py-4 px-4\">Servizi</th>
                      <th className=\"text-left py-4 px-4\">Totale</th>
                      <th className=\"text-left py-4 px-4\">Stato</th>
                      <th className=\"text-right py-4 px-4\">Azioni</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking.id} data-testid={`admin-booking-${booking.id}`}>
                        <td className=\"py-4 px-4\">
                          <div>
                            <p className=\"font-medium\">{booking.user_name}</p>
                            <p className=\"text-sm text-muted-foreground\">{booking.user_phone}</p>
                          </div>
                        </td>
                        <td className=\"py-4 px-4\">
                          {format(parseISO(booking.date), 'd MMM yyyy', { locale: it })}
                        </td>
                        <td className=\"py-4 px-4 font-mono\">{booking.time_slot}</td>
                        <td className=\"py-4 px-4\">
                          <div className=\"flex flex-wrap gap-1\">
                            {booking.services?.map((s, i) => (
                              <span 
                                key={i} 
                                className=\"px-2 py-0.5 rounded bg-muted text-xs\"
                              >
                                {s.name}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className=\"py-4 px-4 font-semibold text-leather\">
                          €{booking.total_price}
                        </td>
                        <td className=\"py-4 px-4\">
                          <span className={`px-2 py-1 rounded text-xs uppercase tracking-wider ${
                            booking.status === 'cancelled' ? 'status-cancelled' : 'status-confirmed'
                          }`}>
                            {booking.status === 'cancelled' ? 'Cancellato' : 'Confermato'}
                          </span>
                        </td>
                        <td className=\"py-4 px-4 text-right\">
                          {booking.status === 'confirmed' && (
                            <Button
                              variant=\"ghost\"
                              size=\"sm\"
                              onClick={() => setCancelDialog({ open: true, bookingId: booking.id })}
                              className=\"text-muted-foreground hover:text-destructive\"
                              data-testid={`admin-cancel-${booking.id}`}
                            >
                              <X className=\"w-4 h-4\" />
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Cancel Dialog */}
      <AlertDialog open={cancelDialog.open} onOpenChange={(open) => setCancelDialog({ ...cancelDialog, open })}>
        <AlertDialogContent className=\"bg-card border-border\">
          <AlertDialogHeader>
            <AlertDialogTitle className=\"font-heading\">Cancella prenotazione</AlertDialogTitle>
            <AlertDialogDescription>
              Sei sicuro di voler cancellare questa prenotazione?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className=\"btn-uppercase\">Annulla</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleCancelBooking}
              className=\"btn-uppercase bg-destructive hover:bg-destructive/90\"
            >
              Cancella
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminDashboard;