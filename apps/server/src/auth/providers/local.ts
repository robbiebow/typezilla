import {
  login,
  logout,
  registerUser,
  resolveSessionUser,
} from '../../repositories/authRepository';
import type { AuthProvider } from '../index';

/**
 * Local (database-backed) auth provider: delegates to the existing authRepository
 * behavior unchanged so the seam adds no new semantics.
 */
export const localAuthProvider: AuthProvider = {
  register: registerUser,
  authenticate: login,
  logout,
  resolveSessionUser,
};
