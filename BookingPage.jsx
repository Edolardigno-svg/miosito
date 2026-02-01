import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import axios from 'axios';
import { format, addDays, isBefore, startOfDay } from 'date-fns';
import { it } from 'date-fns/locale';
import { Scissors, ArrowLeft, ArrowRight, Check, Clock, X } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const STEPS = ['Data', 'Orario', 'Servizi', 'Conferma'];

const BookingPage = () => {
  const navigate = useNavigate();
  const { user, getAuthHeaders } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  
  // Booking data
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedServices, setSelectedServices] = useState([]);
  
  // API data
  const [availableSlots, setAvailableSlots] = useState([]);
  const [services, setServices] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Fetch services on mount
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await axios.get(`${API}/services`);
        setServices(response.data);
      } catch (error) {
        toast.error('Errore nel caricamento dei servizi');
      }
    };
    fetchServices();
  }, []);

  // Fetch slots when date changes
  useEffect(() => {
    if (selectedDate) {
      fetchSlots(selectedDate);
    }
  }, [selectedDate]);

  const fetchSlots = async (date) => {
    setLoadingSlots(true);
    try {
      const dateStr = format(date, 'yyyy-MM-dd');
      const response = await axios.get(`${API}/slots/${dateStr}`);
      setAvailableSlots(response.data);
    } catch (error) {
      toast.error('Errore nel caricamento degli slot');
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleServiceToggle = (serviceId) => {
    setSelectedServices(prev => 
      prev.includes(serviceId)
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const getTotalPrice = () => {
    return services
      .filter(s => selectedServices.includes(s.id))
      .reduce((sum, s) => sum + s.price, 0);
  };

  const getTotalDuration = () => {
    return services
      .filter(s => selectedServices.includes(s.id))
      .reduce((sum, s) => sum + s.duration_minutes, 0);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return selectedDate !== null;
      case 1: return selectedSlot !== null;
      case 2: return selectedServices.length > 0;
      default: return true;
    }
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleConfirmBooking = async () => {
    setLoading(true);
    try {
      await axios.post(
        `${API}/bookings`,
        {
          date: format(selectedDate, 'yyyy-MM-dd'),
          time_slot: selectedSlot,
          service_ids: selectedServices
        },
        { headers: getAuthHeaders() }
      );
      toast.success('Prenotazione confermata!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Errore nella prenotazione');
    } finally {
      setLoading(false);
    }
  };

  const today = startOfDay(new Date());

  return (
    <div className=\"min-h-screen bg-background\">
      {/* Header */}
      <header className=\"fixed top-0 left-0 right-0 z-50 glass\">
        <div className=\"max-w-4xl mx-auto px-6 py-4 flex items-center justify-between\">
          <button 
            onClick={() => navigate('/')}
            className=\"flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors\"
          >
            <ArrowLeft className=\"w-4 h-4\" />
            <span className=\"text-sm\">Esci</span>
          </button>
          <div className=\"flex items-center gap-2\">
            <Scissors className=\"w-5 h-5 text-leather\" />
            <span className=\"font-heading font-semibold\">Prenota</span>
          </div>
          <div className=\"w-16\"></div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className=\"pt-24 pb-8 px-6\">
        <div className=\"max-w-2xl mx-auto\">
          <div className=\"flex items-center justify-between\">
            {STEPS.map((step, i) => (
              <div key={step} className=\"flex items-center\">
                <div className={`
                  flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors
                  ${i < currentStep ? 'bg-leather border-leather text-white' : ''}
                  ${i === currentStep ? 'border-leather text-leather' : ''}
                  ${i > currentStep ? 'border-border text-muted-foreground' : ''}
                `}>
                  {i < currentStep ? (
                    <Check className=\"w-5 h-5\" />
                  ) : (
                    <span className=\"text-sm font-medium\">{i + 1}</span>
                  )}
                </div>
                <span className={`ml-3 text-sm hidden sm:block ${
                  i <= currentStep ? 'text-foreground' : 'text-muted-foreground'
                }`}>
                  {step}
                </span>
                {i < STEPS.length - 1 && (
                  <div className={`
                    w-8 sm:w-16 h-0.5 mx-4
                    ${i < currentStep ? 'bg-leather' : 'bg-border'}
                  `}></div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Step Content */}
      <div className=\"px-6 pb-32\">
        <div className=\"max-w-2xl mx-auto\">
          {/* Step 0: Select Date */}
          {currentStep === 0 && (
            <div className=\"animate-fade-in\">
              <h2 className=\"font-heading text-2xl sm:text-3xl font-bold mb-2 text-center\">
                Scegli una data
              </h2>
              <p className=\"text-muted-foreground text-center mb-8\">
                Seleziona il giorno per il tuo appuntamento
              </p>
              
              <Card className=\"bg-card border-border mx-auto max-w-fit\">
                <CardContent className=\"p-4\">
                  <Calendar
                    mode=\"single\"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) => isBefore(date, today)}
                    locale={it}
                    data-testid=\"booking-calendar\"
                    className=\"rounded-sm\"
                  />
                </CardContent>
              </Card>

              {selectedDate && (
                <p className=\"text-center mt-6 text-leather font-medium\">
                  {format(selectedDate, \"EEEE d MMMM yyyy\", { locale: it })}
                </p>
              )}
            </div>
          )}

          {/* Step 1: Select Time Slot */}
          {currentStep === 1 && (
            <div className=\"animate-fade-in\">
              <h2 className=\"font-heading text-2xl sm:text-3xl font-bold mb-2 text-center\">
                Scegli un orario
              </h2>
              <p className=\"text-muted-foreground text-center mb-8\">
                {format(selectedDate, \"EEEE d MMMM\", { locale: it })}
              </p>

              {loadingSlots ? (
                <div className=\"flex justify-center py-12\">
                  <div className=\"w-8 h-8 border-2 border-leather border-t-transparent rounded-full animate-spin\"></div>
                </div>
              ) : (
                <div className=\"grid grid-cols-3 sm:grid-cols-4 gap-3\">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot.time}
                      data-testid={`slot-${slot.time}`}
                      onClick={() => slot.available && setSelectedSlot(slot.time)}
                      disabled={!slot.available}
                      className={`
                        slot-btn py-3 px-4 rounded-sm border text-center transition-colors
                        ${!slot.available 
                          ? 'border-border bg-muted/50 text-muted-foreground cursor-not-allowed line-through' 
                          : selectedSlot === slot.time
                            ? 'selected'
                            : 'border-border bg-card hover:border-leather'
                        }
                      `}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Select Services */}
          {currentStep === 2 && (
            <div className=\"animate-fade-in\">
              <h2 className=\"font-heading text-2xl sm:text-3xl font-bold mb-2 text-center\">
                Scegli i servizi
              </h2>
              <p className=\"text-muted-foreground text-center mb-8\">
                Puoi selezionare più servizi
              </p>

              <div className=\"space-y-4\">
                {services.map((service) => (
                  <div
                    key={service.id}
                    data-testid={`service-${service.id}`}
                    onClick={() => handleServiceToggle(service.id)}
                    className={`
                      service-card p-5 rounded-sm border cursor-pointer transition-colors
                      ${selectedServices.includes(service.id) 
                        ? 'selected' 
                        : 'border-border bg-card hover:border-muted-foreground'
                      }
                    `}
                  >
                    <div className=\"flex items-start gap-4\">
                      <Checkbox
                        checked={selectedServices.includes(service.id)}
                        onCheckedChange={() => handleServiceToggle(service.id)}
                        className=\"mt-1\"
                      />
                      <div className=\"flex-1\">
                        <div className=\"flex items-center justify-between mb-1\">
                          <h3 className=\"font-semibold\">{service.name}</h3>
                          <span className=\"text-leather font-semibold\">€{service.price}</span>
                        </div>
                        <p className=\"text-muted-foreground text-sm mb-2\">{service.description}</p>
                        <div className=\"flex items-center gap-1 text-muted-foreground text-sm\">
                          <Clock className=\"w-4 h-4\" />
                          <span>{service.duration_minutes} min</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {selectedServices.length > 0 && (
                <div className=\"mt-8 p-4 rounded-sm bg-muted/50 border border-border\">
                  <div className=\"flex justify-between items-center\">
                    <span className=\"text-muted-foreground\">Totale stimato:</span>
                    <div className=\"text-right\">
                      <p className=\"text-xl font-bold text-leather\">€{getTotalPrice()}</p>
                      <p className=\"text-sm text-muted-foreground\">{getTotalDuration()} min</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Confirmation */}
          {currentStep === 3 && (
            <div className=\"animate-fade-in\">
              <h2 className=\"font-heading text-2xl sm:text-3xl font-bold mb-2 text-center\">
                Conferma prenotazione
              </h2>
              <p className=\"text-muted-foreground text-center mb-8\">
                Verifica i dettagli prima di confermare
              </p>

              <Card className=\"bg-card border-border\">
                <CardHeader>
                  <CardTitle className=\"font-heading text-xl\">Riepilogo</CardTitle>
                </CardHeader>
                <CardContent className=\"space-y-6\">
                  <div className=\"flex items-center justify-between pb-4 border-b border-border\">
                    <span className=\"text-muted-foreground\">Data</span>
                    <span className=\"font-medium\">
                      {format(selectedDate, \"EEEE d MMMM yyyy\", { locale: it })}
                    </span>
                  </div>
                  <div className=\"flex items-center justify-between pb-4 border-b border-border\">
                    <span className=\"text-muted-foreground\">Orario</span>
                    <span className=\"font-medium\">{selectedSlot}</span>
                  </div>
                  <div className=\"pb-4 border-b border-border\">
                    <span className=\"text-muted-foreground block mb-3\">Servizi</span>
                    <div className=\"space-y-2\">
                      {services
                        .filter(s => selectedServices.includes(s.id))
                        .map(s => (
                          <div key={s.id} className=\"flex justify-between\">
                            <span>{s.name}</span>
                            <span className=\"text-muted-foreground\">€{s.price}</span>
                          </div>
                        ))
                      }
                    </div>
                  </div>
                  <div className=\"flex items-center justify-between pb-4 border-b border-border\">
                    <span className=\"text-muted-foreground\">Durata totale</span>
                    <span className=\"font-medium\">{getTotalDuration()} minuti</span>
                  </div>
                  <div className=\"flex items-center justify-between pt-2\">
                    <span className=\"font-semibold text-lg\">Totale</span>
                    <span className=\"font-bold text-2xl text-leather\">€{getTotalPrice()}</span>
                  </div>
                </CardContent>
              </Card>

              <div className=\"mt-6 p-4 rounded-sm bg-muted/30 border border-border\">
                <p className=\"text-sm text-muted-foreground\">
                  Prenotazione a nome di <span className=\"text-foreground font-medium\">{user?.name}</span>
                  <br />
                  Contatto: {user?.phone}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Fixed Bottom Navigation */}
      <div className=\"fixed bottom-0 left-0 right-0 glass border-t border-border\">
        <div className=\"max-w-2xl mx-auto px-6 py-4 flex items-center justify-between\">
          <Button
            variant=\"outline\"
            onClick={handleBack}
            disabled={currentStep === 0}
            className=\"btn-uppercase\"
            data-testid=\"booking-back-btn\"
          >
            <ArrowLeft className=\"w-4 h-4 mr-2\" />
            Indietro
          </Button>

          {currentStep < STEPS.length - 1 ? (
            <Button
              onClick={handleNext}
              disabled={!canProceed()}
              className=\"btn-uppercase bg-leather hover:bg-leather/90\"
              data-testid=\"booking-next-btn\"
            >
              Avanti
              <ArrowRight className=\"w-4 h-4 ml-2\" />
            </Button>
          ) : (
            <Button
              onClick={handleConfirmBooking}
              disabled={loading}
              className=\"btn-uppercase bg-leather hover:bg-leather/90\"
              data-testid=\"booking-confirm-btn\"
            >
              {loading ? 'Prenotazione...' : 'Conferma'}
              <Check className=\"w-4 h-4 ml-2\" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingPage;