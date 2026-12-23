import { FormControl, FormGroup } from '@angular/forms';
import { formatPhone, phoneWhenNeeded } from './phone';

describe('telefone', () => {
  it('formata celular, fixo e digitação parcial', () => {
    expect(formatPhone('11999998888')).toBe('(11) 99999-8888');
    expect(formatPhone('1133334444')).toBe('(11) 3333-4444');
    expect(formatPhone('119')).toBe('(11) 9');
    expect(formatPhone('11')).toBe('11');
  });

  it('só é opcional quando a preferência é email', () => {
    const form = (phone: string, preference: string) =>
      new FormGroup({ phone: new FormControl(phone), preference: new FormControl(preference) });
    expect(phoneWhenNeeded(form('', 'email'))).toBeNull();
    expect(phoneWhenNeeded(form('', 'whatsapp'))).toEqual({ phone: true });
    expect(phoneWhenNeeded(form('(11) 99999-8888', 'whatsapp'))).toBeNull();
  });
});
