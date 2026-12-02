import { useApp } from '../context/AppContext';

export default function useCurrentUser() {
  return useApp().currentUser;
}
