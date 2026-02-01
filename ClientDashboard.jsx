import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { format, parseISO, isPast } from 'date-fns';
import { it } from 'date-fns/locale';
import { Scissors, Plus, Calendar, Clock, LogOut, X } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ClientDashboard = () => {
  const navigate = useNavigate();
  const { user, logout, getAuthHeaders } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelDialog, setCancelDialog] = useState({ open: false, bookingId: null });

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await axios.get(`${API}/bookings/my`, {
        headers: getAuthHeaders()
      });
      setBookings(response.data);
    } catch (error) {
      toast.error('Errore nel caricamento delle prenotazioni');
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
      fetchBookings();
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

  const upcomingBookings = bookings.filter(
    b => b.status === 'confirmed' && !isPast(parseISO(`${b.date}T${b.time_slot}`))
  );
  
  const pastBookings = bookings.filter(
    b => b.status === 'cancelled' || isPast(parseISO(`${b.date}T${b.time_slot}`))
  );

  return (
    <div className=\"min-h-screen bg-background\">
      {/* Header */}
      <header className=\"fixed top-0 left-0 right-0 z-50 glass\">
        <div className=\"max-w-6xl mx-auto px-6 py-4 flex items-center justify-between\">
          <Link to=\"/\" className=\"flex items-center gap-2\">
            <Scissors className=\"w-6 h-6 text-leather\" />
            <span className=\"font-heading text-xl font-semibold\">Barbershop</span>
          </Link>
          <div className=\"flex items-center gap-4\">
            <span className=\"text-sm text-muted-foreground hidden sm:block\">
              {user?.name}
            </span>
            <Button
              variant=\"ghost\"
              size=\"sm\"
              onClick={handleLogout}
              data-testid=\"logout-btn\"
              className=\"text-muted-foreground hover:text-foreground\"
            >
              <LogOut className=\"w-4 h-4\" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className=\"pt-24 pb-12 px-6\">
        <div className=\"max-w-4xl mx-auto\">
          {/* Welcome Section */}
          <div className=\"mb-10\">
            <h1 className=\"font-heading text-3xl sm:text-4xl font-bold mb-2\">
              Ciao, {user?.name?.split(' ')[0]}
            </h1>
            <p className=\"text-muted-foreground\">
              Gestisci le tue prenotazioni
            </p>
          </div>

          {/* Quick Action */}
          <Button
            onClick={() => navigate('/book')}
            className=\"btn-uppercase bg-leather hover:bg-leather/90 mb-10\"
            data-testid=\"new-booking-btn\"
          >
            <Plus className=\"w-4 h-4 mr-2\" />
            Nuova Prenotazione
          </Button>

          {/* Upcoming Bookings */}
          <section className=\"mb-12\">
            <h2 className=\"font-heading text-xl font-semibold mb-6\">
              Prenotazioni in Arrivo
            </h2>

            {loading ? (
              <div className=\"flex justify-center py-12\">
                <div className=\"w-8 h-8 border-2 border-leather border-t-transparent rounded-full animate-spin\"></div>
              </div>
            ) : upcomingBookings.length === 0 ? (
              <Card className=\"bg-card border-border\">
                <CardContent className=\"py-12 text-center\">
                  <Calendar className=\"w-12 h-12 text-muted-foreground mx-auto mb-4\" />
                  <p className=\"text-muted-foreground mb-4\">
                    Non hai prenotazioni in programma
                  </p>
                  <Button
                    onClick={() => navigate('/book')}
                    variant=\"outline\"
                    className=\"btn-uppercase\"
                  >
                    Prenota Ora
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className=\"space-y-4\">
                {upcomingBookings.map((booking) => (
                  <Card 
                    key={booking.id} 
                    className=\"bg-card border-border card-hover\"
                    data-testid={`booking-card-${booking.id}`}
                  >
                    <CardContent className=\"p-6\">
                      <div className=\"flex flex-col sm:flex-row sm:items-center justify-between gap-4\">
                        <div>
                          <div className=\"flex items-center gap-3 mb-2\">
                            <Calendar className=\"w-5 h-5 text-leather\" />
                            <span className=\"font-medium\">
                              {format(parseISO(booking.date), \"EEEE d MMMM\", { locale: it })}
                            </span>
                          </div>
                          <div className=\"flex items-center gap-3 mb-3\">
                            <Clock className=\"w-5 h-5 text-muted-foreground\" />
                            <span className=\"text-muted-foreground\">{booking.time_slot}</span>
                          </div>
                          <div className=\"flex flex-wrap gap-2\">
                            {booking.services?.map((s, i) => (
                              <span 
                                key={i} 
                                className=\"px-3 py-1 rounded-full bg-muted text-sm\"
                              >
                                {s.name}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className=\"flex items-center gap-4\">
                          <div className=\"text-right\">
                            <p className=\"text-2xl font-bold text-leather\">€{booking.total_price}</p>
                            <p className=\"text-sm text-muted-foreground\">{booking.total_duration} min</p>
                          </div>
                          <Button
                            variant=\"ghost\"
                            size=\"icon\"
                            onClick={() => setCancelDialog({ open: true, bookingId: booking.id })}
                            className=\"text-muted-foreground hover:text-destructive\"
                            data-testid={`cancel-booking-${booking.id}`}
                          >
                            <X className=\"w-5 h-5\" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Past Bookings */}
          {pastBookings.length > 0 && (
            <section>
              <h2 className=\"font-heading text-xl font-semibold mb-6 text-muted-foreground\">
                Storico
              </h2>
              <div className=\"space-y-4 opacity-60\">
                {pastBookings.map((booking) => (
                  <Card 
                    key={booking.id} 
                    className=\"bg-card border-border\"
                  >
                    <CardContent className=\"p-6\">
                      <div className=\"flex flex-col sm:flex-row sm:items-center justify-between gap-4\">
                        <div>
                          <div className=\"flex items-center gap-3 mb-2\">
                            <Calendar className=\"w-5 h-5 text-muted-foreground\" />
                            <span className=\"font-medium\">
                              {format(parseISO(booking.date), \"d MMMM yyyy\", { locale: it })}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-xs uppercase tracking-wider ${
                              booking.status === 'cancelled' ? 'status-cancelled' : 'status-confirmed'
                            }`}>
                              {booking.status === 'cancelled' ? 'Cancellato' : 'Completato'}
                            </span>
                          </div>
                          <div className=\"flex flex-wrap gap-2\">
                            {booking.services?.map((s, i) => (
                              <span 
                                key={i} 
                                className=\"px-3 py-1 rounded-full bg-muted text-sm\"
                              >
                                {s.name}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className=\"text-right\">
                          <p className=\"text-xl font-bold\">€{booking.total_price}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Cancel Dialog */}
      <AlertDialog open={cancelDialog.open} onOpenChange={(open) => setCancelDialog({ ...cancelDialog, open })}>
        <AlertDialogContent className=\"bg-card border-border\">
          <AlertDialogHeader>
            <AlertDialogTitle className=\"font-heading\">Cancella prenotazione</AlertDialogTitle>
            <AlertDialogDescription>
              Sei sicuro di voler cancellare questa prenotazione? L'azione non può essere annullata.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className=\"btn-uppercase\">Annulla</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleCancelBooking}
              className=\"btn-uppercase bg-destructive hover:bg-destructive/90\"
              data-testid=\"confirm-cancel-btn\"
            >
              Cancella
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default ClientDashboard;