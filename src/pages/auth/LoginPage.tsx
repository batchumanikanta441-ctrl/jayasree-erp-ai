import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, LogIn, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginType, setLoginType] = useState<'customer' | 'owner'>('owner');
  const [error, setError] = useState('');
  const { login, loginAsCustomer, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    let success = false;
    if (loginType === 'owner') {
      success = await login(email, password);
      if (success) navigate('/erp');
    } else {
      success = await loginAsCustomer(email, password);
      if (success) navigate('/customer');
    }
    if (!success) setError('Invalid credentials. Try the demo accounts below.');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg-primary)' }}>
      {/* Left Panel - Branding */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--gradient-hero)', position: 'relative', overflow: 'hidden',
        padding: '2rem',
      }} className="desktop-nav">
        <div style={{ position: 'absolute', inset: 0, opacity: 0.03, backgroundImage: 'linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        <div style={{ position: 'absolute', top: '20%', right: '10%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,158,11,0.1) 0%, transparent 70%)' }} />
        
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
          style={{ maxWidth: 450, position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
            <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: 'var(--gradient-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.5rem', color: 'var(--text-inverse)' }}>J</div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.25rem' }}>Jayasree ERP AI</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--color-accent-400)', fontWeight: 600, letterSpacing: '0.1em' }}>ENTERPRISE PLATFORM</div>
            </div>
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.25rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '1rem' }}>
            Manage Your Business <span className="gradient-text">Smarter</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.8 }}>
            AI-powered ERP platform for steel, cement, and construction materials trading. 
            Inventory, sales, billing, and analytics — all in one place.
          </p>
        </motion.div>
      </div>

      {/* Right Panel - Login Form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', maxWidth: 560 }}>
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
          style={{ width: '100%', maxWidth: 400 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>Welcome back</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Sign in to your account</p>

          {/* Login Type Toggle */}
          <div style={{
            display: 'flex', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)',
            padding: '0.25rem', marginBottom: '1.5rem', border: '1px solid var(--border-primary)',
          }}>
            {(['owner', 'customer'] as const).map((type) => (
              <button key={type} onClick={() => setLoginType(type)} style={{
                flex: 1, padding: '0.625rem', borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem', fontWeight: 600, transition: 'all var(--transition-fast)',
                background: loginType === type ? 'var(--gradient-accent)' : 'transparent',
                color: loginType === type ? 'var(--text-inverse)' : 'var(--text-muted)',
                textTransform: 'capitalize',
              }}>{type === 'owner' ? 'Owner / Staff' : 'Customer'}</button>
            ))}
          </div>

          {error && (
            <div style={{ padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', color: 'var(--color-danger-400)', fontSize: '0.85rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="input-group">
              <label className="input-label">Email Address</label>
              <input className="input-field" type="email" required placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="input-group">
              <label className="input-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                Password
                <Link to="/login" style={{ fontSize: '0.8rem', color: 'var(--color-accent-400)' }}>Forgot?</Link>
              </label>
              <div style={{ position: 'relative' }}>
                <input className="input-field" type={showPassword ? 'text' : 'password'} required placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} style={{ paddingRight: 40 }} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)' }}>
                  {showPassword ? <EyeOff size={18} color="var(--text-muted)" /> : <Eye size={18} color="var(--text-muted)" />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={isLoading}>
              {isLoading ? 'Signing in...' : <><LogIn size={18} /> Sign In</>}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--color-accent-400)', fontWeight: 600 }}>Create Account</Link>
          </p>

          {/* Demo credentials */}
          <div style={{ marginTop: '2rem', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <Sparkles size={14} color="var(--color-accent-400)" />
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-accent-400)' }}>DEMO ACCOUNTS</span>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.8 }}>
              <p><strong style={{ color: 'var(--text-secondary)' }}>Owner:</strong> owner@jayasree.in / any password</p>
              <p><strong style={{ color: 'var(--text-secondary)' }}>Customer:</strong> any email / any password</p>
            </div>
          </div>

          <Link to="/" style={{ display: 'block', textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            ← Back to Website
          </Link>
        </motion.div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
        }
      `}</style>
    </div>
  );
}
