import { Navigate } from 'react-router-dom';

export default function AuthGuard({ isAuthed, children }) {
  if (!isAuthed) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

