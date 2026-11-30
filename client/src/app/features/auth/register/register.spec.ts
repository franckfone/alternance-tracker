import { FormControl, FormGroup } from '@angular/forms';
import { passwordsMatch } from './register';

describe('passwordsMatch', () => {
  const group = (password: string, confirmPassword: string) =>
    new FormGroup({ password: new FormControl(password), confirmPassword: new FormControl(confirmPassword) });

  it('valide des mots de passe identiques', () => {
    expect(passwordsMatch(group('password123', 'password123'))).toBeNull();
  });

  it('signale des mots de passe différents', () => {
    expect(passwordsMatch(group('password123', 'autre'))).toEqual({ passwordsMismatch: true });
  });
});
