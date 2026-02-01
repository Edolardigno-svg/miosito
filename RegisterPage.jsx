import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Scissors, ArrowLeft } from 'lucide-react';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Le password non coincidono');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('La password deve essere di almeno 6 caratteri');
      return;
    }

    setLoading(true);
    
    try {
      await register(formData.name, formData.email, formData.phone, formData.password);
      toast.success('Registrazione completata!');
      navigate('/book');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Errore durante la registrazione');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className=\"min-h-screen grid lg:grid-cols-2\">
      {/* Left - Form */}
      <div className=\"flex flex-col justify-center px-8 lg:px-16 xl:px-24 py-12\">
        <Link 
          to=\"/\" 
          className=\"flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-12\"
        >
          <ArrowLeft className=\"w-4 h-4\" />
          <span className=\"text-sm\">Torna alla home</span>
        </Link>

        <div className=\"max-w-md w-full mx-auto lg:mx-0\">
          <div className=\"flex items-center gap-3 mb-8\">
            <Scissors className=\"w-8 h-8 text-leather\" />
            <span className=\"font-heading text-2xl font-semibold\">Barbershop</span>
          </div>

          <Card className=\"bg-card border-border\">
            <CardHeader className=\"space-y-1\">
              <CardTitle className=\"font-heading text-2xl\">Registrati</CardTitle>
              <CardDescription>
                Crea un account per prenotare i tuoi appuntamenti
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className=\"space-y-4\">
                <div className=\"space-y-2\">
                  <Label htmlFor=\"name\">Nome completo</Label>
                  <Input
                    id=\"name\"
                    type=\"text\"
                    data-testid=\"register-name-input\"
                    placeholder=\"Mario Rossi\"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    className=\"bg-background\"
                  />
                </div>
                <div className=\"space-y-2\">
                  <Label htmlFor=\"email\">Email</Label>
                  <Input
                    id=\"email\"
                    type=\"email\"
                    data-testid=\"register-email-input\"
                    placeholder=\"nome@esempio.com\"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className=\"bg-background\"
                  />
                </div>
                <div className=\"space-y-2\">
                  <Label htmlFor=\"phone\">Telefono</Label>
                  <Input
                    id=\"phone\"
                    type=\"tel\"
                    data-testid=\"register-phone-input\"
                    placeholder=\"+39 333 123 4567\"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    className=\"bg-background\"
                  />
                </div>
                <div className=\"space-y-2\">
                  <Label htmlFor=\"password\">Password</Label>
                  <Input
                    id=\"password\"
                    type=\"password\"
                    data-testid=\"register-password-input\"
                    placeholder=\"••••••••\"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    className=\"bg-background\"
                  />
                </div>
                <div className=\"space-y-2\">
                  <Label htmlFor=\"confirmPassword\">Conferma Password</Label>
                  <Input
                    id=\"confirmPassword\"
                    type=\"password\"
                    data-testid=\"register-confirm-password-input\"
                    placeholder=\"••••••••\"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    required
                    className=\"bg-background\"
                  />
                </div>
                <Button
                  type=\"submit\"
                  data-testid=\"register-submit-btn\"
                  className=\"w-full btn-uppercase bg-leather hover:bg-leather/90\"
                  disabled={loading}
                >
                  {loading ? 'Registrazione in corso...' : 'Registrati'}
                </Button>
              </form>

              <div className=\"mt-6 text-center text-sm\">
                <span className=\"text-muted-foreground\">Hai già un account? </span>
                <Link 
                  to=\"/login\" 
                  className=\"text-leather hover:underline font-medium\"
                >
                  Accedi
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right - Image */}
      <div className=\"relative hidden lg:block\">
        <div className=\"absolute inset-0 bg-gradient-to-r from-background to-transparent z-10\"></div>
        <img
          src=\"https://images.unsplash.com/photo-1593269211259-b2367de7dba6?crop=entropy&cs=srgb&fm=jpg&q=85\"
          alt=\"Barbershop\"
          className=\"w-full h-full object-cover\"
        />
      </div>
    </div>
  );
};

export default RegisterPage;