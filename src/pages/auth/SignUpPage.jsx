import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/Ui';

export default function SignUpPage() {
  const { signUp } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', role: 'student', password: '', confirm: '' });
  const [error, setError] = useState('');
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();
    if (form.password.length < 8) return setError('Use at least 8 characters for your password.');
    if (form.password !== form.confirm) return setError('Your passwords do not match.');
    const result = signUp(form);
    if (result.ok) navigate('/app/overview');
    else setError(result.message);
  };

  return <AuthLayout>
    <Link to="/login" className="back-link"><ArrowLeft size={15} /> Back to sign in</Link>
    <div className="auth-heading"><span className="auth-kicker">GET YOUR TEAM STARTED</span><h1>Create your account</h1><p>Bring your project planning into one shared space.</p></div>
    <form className="auth-form signup-form" onSubmit={submit}>
      <label className="field"><span>Full name</span><input autoComplete="name" value={form.name} onChange={set('name')} placeholder="Your name" required /></label>
      <label className="field"><span>University email</span><input type="email" autoComplete="email" value={form.email} onChange={set('email')} placeholder="you@university.edu" required /></label>
      <label className="field"><span>Choose your role</span><select value={form.role} onChange={set('role')}><option value="student">Student / team member</option><option value="leader">Team leader</option><option value="faculty">Faculty / guide</option></select></label>
      <div className="form-pair"><label className="field"><span>Password</span><input type="password" autoComplete="new-password" value={form.password} onChange={set('password')} minLength={8} placeholder="At least 8 characters" required /></label><label className="field"><span>Confirm password</span><input type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')} placeholder="Repeat password" required /></label></div>
      {error && <div className="form-error" role="alert">{error}</div>}
      <Button type="submit" className="auth-submit">Create account <ArrowRight size={17} /></Button>
    </form>
    <div className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></div>
    <div className="auth-demo-note">This creates a local browser demo account only.</div>
  </AuthLayout>;
}
