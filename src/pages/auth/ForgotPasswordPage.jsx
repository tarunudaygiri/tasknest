import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, MailCheck } from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { Button } from '../../components/Ui';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const submit = (event) => { event.preventDefault(); setSent(true); };
  return <AuthLayout>
    <Link to="/login" className="back-link"><ArrowLeft size={15} /> Back to sign in</Link>
    {!sent ? <><div className="auth-heading"><span className="auth-kicker">ACCOUNT RECOVERY</span><h1>Forgot your password?</h1><p>Enter the email on your TaskNest account and we’ll show you the next step.</p></div><form className="auth-form" onSubmit={submit}><label className="field"><span>Email address</span><input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@university.edu" required /></label><Button type="submit" className="auth-submit">Continue</Button></form><div className="auth-demo-note">Password recovery is simulated in this frontend demo.</div></> : <div className="recovery-success"><span><MailCheck size={24} /></span><div className="auth-kicker">REQUEST RECEIVED</div><h1>Check your inbox</h1><p>If <b>{email}</b> belongs to a demo account, you would receive a password reset link.</p><Link to="/login" className="button button-primary">Return to sign in</Link></div>}
  </AuthLayout>;
}
