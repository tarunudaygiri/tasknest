import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, GraduationCap, ShieldCheck, UsersRound } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/Ui';

const demos = [
  { role: 'student', name: 'Student member', email: 'student@tasknest.demo', icon: GraduationCap, className: 'demo-blue' },
  { role: 'leader', name: 'Team leader', email: 'leader@tasknest.demo', icon: UsersRound, className: 'demo-violet' },
  { role: 'faculty', name: 'Faculty guide', email: 'faculty@tasknest.demo', icon: ShieldCheck, className: 'demo-green' },
];

export default function LoginPage() {
  const { signIn } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('student@tasknest.demo');
  const [password, setPassword] = useState('tasknest123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const submit = (event) => {
    event.preventDefault();
    setError('');
    const result = signIn(email, password);
    if (result.ok) navigate('/app/overview');
    else setError(result.message);
  };

  const chooseDemo = (demo) => { setEmail(demo.email); setPassword('tasknest123'); setError(''); };

  return <AuthLayout>
    <div className="auth-heading"><span className="auth-kicker">WELCOME BACK</span><h1>Sign in to your workspace</h1><p>Pick up where your team left off.</p></div>
    <form className="auth-form" onSubmit={submit}>
      <label className="field"><span>Email address</span><input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@university.edu" required /></label>
      <label className="field"><span>Password <Link to="/forgot-password">Forgot password?</Link></span><span className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((show) => !show)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
      {error && <div className="form-error" role="alert">{error}</div>}
      <Button type="submit" className="auth-submit">Sign in <ArrowRight size={17} /></Button>
    </form>
    <div className="auth-separator"><span /> <b>OR CONTINUE WITH A DEMO ROLE</b> <span /></div>
    <div className="demo-options">{demos.map(({ role, name, email: demoEmail, icon: Icon, className }) => <button key={role} className={`demo-option ${className} ${email === demoEmail ? 'demo-selected' : ''}`} onClick={() => chooseDemo({ email: demoEmail })}><span className="demo-icon"><Icon size={17} /></span><span><b>{name}</b><small>{demoEmail}</small></span><i /></button>)}</div>
    <div className="auth-switch">New to TaskNest? <Link to="/signup">Create an account</Link></div>
    <div className="auth-demo-note">Demo password: <b>tasknest123</b></div>
  </AuthLayout>;
}
