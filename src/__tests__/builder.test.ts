import {compile} from '..';
import {type Rule} from '../types';

describe('builder', () => {
  it('unknown rule type', () => {
    const rule = {type: 'nope'} as unknown as Rule<unknown>;

    expect(() => compile(rule)).toThrow(/Unknown "nope"/);
  });

  it('does not leak locations after a throw', () => {
    const bad = {
      type: 'object',
      properties: {a: {type: 'string', min: 5, max: 1}},
    } as Rule<{a: string}>;
    expect(() => compile(bad)).toThrow();

    const check = compile<string>({type: 'string', min: 1});
    const violations: Parameters<typeof check>[1] = [];
    check('', violations);

    expect(violations[0]).not.toHaveProperty('location');
  });
});
