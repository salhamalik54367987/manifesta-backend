// File: manifesta-backend/tests/utils/validators.test.js

const { validatePassword } = require('../../utils/validators');

describe('validatePassword', () => {
  test('validatePassword_withFiveCharacters_throwsError', () => {
    expect(() => validatePassword('12345')).toThrow(
      'Password must be at least 6 characters'
    );
  });

  test('validatePassword_withSixCharacters_returnsTrue', () => {
    expect(validatePassword('123456')).toBe(true);
  });

  test('validatePassword_withSevenCharacters_returnsTrue', () => {
    expect(validatePassword('1234567')).toBe(true);
  });

  test('validatePassword_withEmptyString_throwsError', () => {
    expect(() => validatePassword('')).toThrow(
      'Password must be at least 6 characters'
    );
  });

  test('validatePassword_withNoValue_throwsError', () => {
    expect(() => validatePassword(undefined)).toThrow(
      'Password must be at least 6 characters'
    );
  });
});