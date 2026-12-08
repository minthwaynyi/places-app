import { useState, type SubmitEvent } from 'react';
import { Modal, Form, Button, Alert } from 'react-bootstrap';
import type { User } from '../types';

type AuthModalProps = {
  show: boolean;
  onHide: () => void;
  onAuthSuccess: (user: User) => void;
};

export const AuthModal = ({ show, onHide, onAuthSuccess }: AuthModalProps) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState<{ variant: 'danger' | 'success'; text: string } | null>(
    null
  );
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setName('');
    setPassword('');
    setFeedback(null);
  };

  const switchMode = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    resetForm();
  };

  const handleClose = () => {
    setMode('login');
    resetForm();
    onHide();
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedback(null);
    setLoading(true);

    const endpoint = mode === 'login' ? '/api/login' : '/api/users';

    try {
      const response = await fetch(import.meta.env.VITE_SERVER_URL + endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, password }),
      });

      if (!response.ok) {
        if (mode === 'login') {
          setFeedback({
            variant: 'danger',
            text: response.status === 401 ? 'Invalid credentials.' : 'Login failed.',
          });
        } else {
          setFeedback({
            variant: 'danger',
            text: response.status === 409 ? 'User already exists.' : 'Signup failed.',
          });
        }
        return;
      }

      const user: User = await response.json();

      if (mode === 'login' || user.Token) {
        onAuthSuccess(user);
        handleClose();
      } else {
        setMode('login');
        setPassword('');
        setFeedback({
          variant: 'success',
          text: 'Account created! Please log in.',
        });
      }
    } catch {
      setFeedback({
        variant: 'danger',
        text: 'Network error. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>{mode === 'login' ? 'Log In' : 'Create an Account'}</Modal.Title>
      </Modal.Header>

      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {feedback && <Alert variant={feedback.variant}>{feedback.text}</Alert>}

          <Form.Group className="mb-3" controlId="authUsername">
            <Form.Label>Username</Form.Label>
            <Form.Control
              className='rounded-pill'
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter username"
              autoFocus
              required
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="authPassword">
            <Form.Label>Password</Form.Label>
            <Form.Control
              className='rounded-pill'
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </Form.Group>

          <Button  type="submit" variant="primary" className="w-100 rounded-pill" disabled={loading}>
            {loading
              ? mode === 'login'
                ? 'Logging in...'
                : 'Signing up...'
              : mode === 'login'
                ? 'Log In'
                : 'Sign Up'}
          </Button>
        </Modal.Body>

        <Modal.Footer className="justify-content-center">
          {mode === 'login' ? (
            <span className="small text-body-secondary">
              Don&apos;t have an account?{' '}
              <Button
                variant="link"
                size="sm"
                className="p-0 align-baseline"
                onClick={() => switchMode('signup')}
              >
                Sign up
              </Button>
            </span>
          ) : (
            <span className="small text-body-secondary">
              Already have an account?{' '}
              <Button
                variant="link"
                size="sm"
                className="p-0 align-baseline"
                onClick={() => switchMode('login')}
              >
                Log in
              </Button>
            </span>
          )}
        </Modal.Footer>
      </Form>
    </Modal>
  );
};