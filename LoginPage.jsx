import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Scissors, ArrowLeft } from 'lucide-react';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const user = await login(formData.email, formData.password);
      toast.success('Accesso effettuato con successo!');
      
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Credenziali non valide');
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
              <CardTitle className=\"font-heading text-2xl\">Accedi</CardTitle>
              <CardDescription>
                Inserisci le tue credenziali per accedere
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className=\"space-y-4\">
                <div className=\"space-y-2\">
                  <Label htmlFor=\"email\">Email</Label>
                  <Input
                    id=\"email\"
                    type=\"email\"
                    data-testid=\"login-email-input\"
                    placeholder=\"nome@esempio.com\"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    className=\"bg-background\"
                  />
                </div>
                <div className=\"space-y-2\">
                  <Label htmlFor=\"password\">Password</Label>
                  <Input
                    id=\"password\"
                    type=\"password\"
                    data-testid=\"login-password-input\"
                    placeholder=\"••••••••\"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    className=\"bg-background\"
                  />
                </div>
                <Button
                  type=\"submit\"
                  data-testid=\"login-submit-btn\"
                  className=\"w-full btn-uppercase bg-leather hover:bg-leather/90\"
                  disabled={loading}
                >
                  {loading ? 'Accesso in corso...' : 'Accedi'}
                </Button>
              </form>

              <div className=\"mt-6 text-center text-sm\">
                <span className=\"text-muted-foreground\">Non hai un account? </span>
                <Link 
                  to=\"/register\" 
                  className=\"text-leather hover:underline font-medium\"
                >
                  Registrati
                </Link>
              </div>

              <div className=\"mt-6 p-4 rounded-sm bg-muted/50 border border-border\">
                <p className=\"text-xs text-muted-foreground mb-2\">Account Admin demo:</p>
                <p className=\"text-xs font-mono\">admin@barbershop.com / admin123</p>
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

export default LoginPage;