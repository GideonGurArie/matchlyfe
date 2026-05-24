import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Heart, Shield, Sparkles, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';

function parseServerError(err) {
  const data = err?.data;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.message || e.msg || String(e)).join(' • ');
  }
  return data?.message || err?.message || 'אירעה שגיאה. נסה שוב.';
}

const hebrewErrors = {
  'Invalid credentials':    'אימייל או סיסמה שגויים. נסה שוב.',
  'User already exists':    'כתובת האימייל כבר רשומה.',
  'Email already in use':   'כתובת האימייל כבר רשומה.',
  'Email already registered': 'כתובת האימייל כבר רשומה.',
  'User not found':         'לא נמצא חשבון עם אימייל זה.',
  'Failed to fetch':        'שגיאת רשת. בדוק שהשרת פועל.',
  'Network Error':          'שגיאת רשת. בדוק את החיבור לאינטרנט.',
};

function translateError(raw) {
  for (const [key, val] of Object.entries(hebrewErrors)) {
    if (raw?.includes(key)) return val;
  }
  return raw || 'אירעה שגיאה. נסה שוב.';
}

export default function Landing() {
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');

  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  // Already logged-in users bypass landing
  useEffect(() => {
    if (isAuthenticated) navigate('/discover', { replace: true });
  }, [isAuthenticated, navigate]);

  const resetLogin = () => {
    setShowLogin(false);
    setError('');
    setEmail('');
    setPassword('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('נא למלא אימייל וסיסמה.'); return; }
    setLoading(true);
    try {
      await login(email, password);
      navigate('/discover');
    } catch (err) {
      setError(translateError(parseServerError(err)));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-b from-background via-accent/30 to-background flex flex-col font-heebo">
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">

        {/* Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="mb-8"
        >
          <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Heart className="w-10 h-10 text-primary" fill="currentColor" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-1">Matchly</h1>
          <p className="text-muted-foreground text-sm">Israel</p>
        </motion.div>

        <AnimatePresence mode="wait">

          {/* ── CTA ── */}
          {!showLogin && (
            <motion.div
              key="cta"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="w-full max-w-xs"
            >
              <h2 className="text-xl font-semibold text-foreground mb-3 leading-relaxed">
                להכיר אנשים שמתאימים
                <br />
                לך באמת
              </h2>
              <p className="text-muted-foreground text-sm mb-8 max-w-xs mx-auto leading-relaxed">
                הכרויות איכותיות, בטוחות ואמיתיות.
              </p>
              <div className="space-y-3">
                <Button
                  onClick={() => navigate('/onboarding')}
                  className="w-full h-12 rounded-2xl text-base font-semibold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25"
                >
                  הרשמה
                </Button>
                <Button
                  onClick={() => setShowLogin(true)}
                  variant="outline"
                  className="w-full h-12 rounded-2xl text-base font-semibold border-2"
                >
                  כבר יש לי חשבון
                </Button>
              </div>
            </motion.div>
          )}

          {/* ── Login form ── */}
          {showLogin && (
            <motion.div
              key="login"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="w-full max-w-xs"
            >
              <h2 className="text-xl font-semibold text-foreground mb-6">התחברות</h2>

              <form onSubmit={handleLogin} className="space-y-4 text-right">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">אימייל</label>
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 rounded-xl text-left"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">סיסמה</label>
                  <div className="relative">
                    <Input
                      type={showPassword ? 'text' : 'password'}
                      placeholder="הסיסמה שלך"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="h-12 rounded-xl text-left pr-10"
                      dir="ltr"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm text-destructive bg-destructive/10 rounded-xl px-4 py-2 text-right"
                  >
                    {error}
                  </motion.p>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 rounded-2xl text-base font-semibold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25"
                >
                  {loading ? 'אנא המתן...' : 'התחברות'}
                </Button>

                <button
                  type="button"
                  onClick={resetLogin}
                  className="w-full text-sm text-muted-foreground hover:text-foreground py-2"
                >
                  ← חזרה
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Trust badges */}
        {!showLogin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="mt-10 flex items-center gap-6 text-muted-foreground"
          >
            <div className="flex items-center gap-1.5 text-xs">
              <Shield className="w-3.5 h-3.5" /><span>בטיחות</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <Heart className="w-3.5 h-3.5" /><span>כבוד</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <Sparkles className="w-3.5 h-3.5" /><span>התאמה אמיתית</span>
            </div>
          </motion.div>
        )}
      </div>

      <p className="text-center text-[11px] text-muted-foreground pb-6 px-6">
        אנחנו שמים דגש על כבוד, בטיחות והתאמה אמיתית
      </p>
    </div>
  );
}
