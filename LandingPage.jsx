import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Scissors, Clock, CalendarDays, Star } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();

  const handleBookNow = () => {
    if (user) {
      navigate('/book');
    } else {
      navigate('/login');
    }
  };

  const handleDashboard = () => {
    if (isAdmin) {
      navigate('/admin');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className=\"min-h-screen bg-background\">
      {/* Navigation */}
      <nav className=\"fixed top-0 left-0 right-0 z-50 glass\">
        <div className=\"max-w-7xl mx-auto px-6 py-4 flex items-center justify-between\">
          <div className=\"flex items-center gap-3\">
            <Scissors className=\"w-6 h-6 text-leather\" />
            <span className=\"font-heading text-xl font-semibold\">Barbershop</span>
          </div>
          <div className=\"flex items-center gap-4\">
            {user ? (
              <>
                <span className=\"text-sm text-muted-foreground hidden sm:block\">
                  Ciao, {user.name}
                </span>
                <Button
                  data-testid=\"dashboard-btn\"
                  variant=\"outline\"
                  onClick={handleDashboard}
                  className=\"btn-uppercase text-xs\"
                >
                  Dashboard
                </Button>
              </>
            ) : (
              <>
                <Button
                  data-testid=\"login-btn\"
                  variant=\"ghost\"
                  onClick={() => navigate('/login')}
                  className=\"btn-uppercase text-xs\"
                >
                  Accedi
                </Button>
                <Button
                  data-testid=\"register-btn\"
                  onClick={() => navigate('/register')}
                  className=\"btn-uppercase text-xs bg-leather hover:bg-leather/90\"
                >
                  Registrati
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section - Split Screen */}
      <section className=\"min-h-screen grid lg:grid-cols-2\">
        {/* Left - Content */}
        <div className=\"flex flex-col justify-center px-8 lg:px-16 xl:px-24 pt-24 lg:pt-0\">
          <div className=\"stagger-children\">
            <p className=\"text-leather uppercase tracking-widest text-sm font-medium mb-4\">
              Prenota il tuo appuntamento
            </p>
            <h1 className=\"font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6\">
              L'arte della<br />
              <span className=\"text-leather\">cura maschile</span>
            </h1>
            <p className=\"text-muted-foreground text-lg mb-10 max-w-md leading-relaxed\">
              Prenota il tuo taglio in pochi click. Scegli data, orario e servizi 
              per un'esperienza personalizzata.
            </p>
            <div className=\"flex flex-col sm:flex-row gap-4\">
              <Button
                data-testid=\"book-now-btn\"
                onClick={handleBookNow}
                size=\"lg\"
                className=\"btn-uppercase bg-leather hover:bg-leather/90 px-10 py-6 text-base\"
              >
                Prenota Ora
              </Button>
              <Button
                data-testid=\"services-btn\"
                variant=\"outline\"
                size=\"lg\"
                onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}
                className=\"btn-uppercase px-10 py-6 text-base\"
              >
                I Nostri Servizi
              </Button>
            </div>
          </div>
        </div>

        {/* Right - Image */}
        <div className=\"relative hidden lg:block\">
          <div className=\"absolute inset-0 bg-gradient-to-l from-transparent to-background z-10\"></div>
          <img
            src=\"https://images.unsplash.com/photo-1593269211259-b2367de7dba6?crop=entropy&cs=srgb&fm=jpg&q=85\"
            alt=\"Barbershop\"
            className=\"w-full h-full object-cover\"
          />
        </div>
      </section>

      {/* Features Section */}
      <section className=\"py-24 px-8 lg:px-16\">
        <div className=\"max-w-6xl mx-auto\">
          <div className=\"grid md:grid-cols-3 gap-8\">
            {[
              {
                icon: CalendarDays,
                title: 'Prenota Online',
                description: 'Scegli giorno e ora in pochi click, senza chiamare'
              },
              {
                icon: Clock,
                title: 'Slot da 30 min',
                description: 'Orari flessibili dalle 9:00 alle 19:00'
              },
              {
                icon: Star,
                title: 'Servizi Premium',
                description: 'Taglio, barba, shampoo e trattamenti completi'
              }
            ].map((feature, i) => (
              <div
                key={i}
                className=\"p-8 rounded-sm bg-card border border-border card-hover\"
              >
                <feature.icon className=\"w-10 h-10 text-leather mb-6\" />
                <h3 className=\"font-heading text-xl font-semibold mb-3\">{feature.title}</h3>
                <p className=\"text-muted-foreground\">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id=\"services\" className=\"py-24 px-8 lg:px-16 bg-card/50\">
        <div className=\"max-w-6xl mx-auto\">
          <div className=\"text-center mb-16\">
            <p className=\"text-leather uppercase tracking-widest text-sm font-medium mb-4\">
              Cosa offriamo
            </p>
            <h2 className=\"font-heading text-3xl sm:text-4xl font-bold\">I Nostri Servizi</h2>
          </div>
          
          <div className=\"grid sm:grid-cols-2 lg:grid-cols-3 gap-6\">
            {[
              { name: 'Taglio Capelli', price: '€20', duration: '30 min' },
              { name: 'Taglio + Barba', price: '€30', duration: '45 min' },
              { name: 'Barba', price: '€15', duration: '20 min' },
              { name: 'Shampoo', price: '€8', duration: '15 min' },
              { name: 'Trattamento Completo', price: '€45', duration: '60 min' },
            ].map((service, i) => (
              <div
                key={i}
                className=\"p-6 rounded-sm bg-card border border-border card-hover\"
              >
                <div className=\"flex justify-between items-start mb-4\">
                  <h3 className=\"font-heading text-lg font-semibold\">{service.name}</h3>
                  <span className=\"text-leather font-semibold\">{service.price}</span>
                </div>
                <div className=\"flex items-center gap-2 text-muted-foreground text-sm\">
                  <Clock className=\"w-4 h-4\" />
                  <span>{service.duration}</span>
                </div>
              </div>
            ))}
          </div>
          
          <div className=\"text-center mt-12\">
            <Button
              data-testid=\"book-service-btn\"
              onClick={handleBookNow}
              size=\"lg\"
              className=\"btn-uppercase bg-leather hover:bg-leather/90 px-12\"
            >
              Prenota un Servizio
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className=\"py-24 px-8 lg:px-16\">
        <div className=\"max-w-4xl mx-auto text-center\">
          <h2 className=\"font-heading text-3xl sm:text-4xl font-bold mb-6\">
            Pronto per un nuovo look?
          </h2>
          <p className=\"text-muted-foreground text-lg mb-10 max-w-2xl mx-auto\">
            Prenota ora il tuo appuntamento e lascia che i nostri esperti 
            si prendano cura del tuo stile.
          </p>
          <Button
            data-testid=\"final-cta-btn\"
            onClick={handleBookNow}
            size=\"lg\"
            className=\"btn-uppercase bg-leather hover:bg-leather/90 px-12 py-6 text-base\"
          >
            Prenota Ora
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className=\"py-8 px-8 border-t border-border\">
        <div className=\"max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4\">
          <div className=\"flex items-center gap-2\">
            <Scissors className=\"w-5 h-5 text-leather\" />
            <span className=\"font-heading font-semibold\">Barbershop</span>
          </div>
          <p className=\"text-muted-foreground text-sm\">
            © 2024 Barbershop. Tutti i diritti riservati.
          </p>
        </div>
      </footer>
    </div>
  );
};