/* eslint-disable unicorn/no-useless-undefined */
import {compile} from '../..';
import {type Builder} from '../../builder';
import {type Rule, type Violation} from '../../types';
import {buildRuleArray} from '../array';

describe('rule array', () => {
  it('unexpected rule', () => {
    const rule = {type: 'string'} as unknown as Rule<string[]>;

    expect(() => buildRuleArray({} as Builder, rule)).toThrow(/Unexpected/);
  });

  it('field nullable', () => {
    const rule: Rule<number[] | null> = {
      type: 'array',
      items: {type: 'number'},
      nullable: true,
    };

    expect(cc(rule, undefined)).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, null)).toMatchInlineSnapshot(`[]`);
  });

  it('field not null', () => {
    const rule: Rule<number[]> = {type: 'array', items: {type: 'number'}};

    expect(cc(rule, null)).toMatchInlineSnapshot(`
      [
        {
          "message": "Required field cannot be null.",
          "reason": "field not null",
        },
      ]
    `);

    rule.messages = {'field not null': 'custom'};

    expect(cc(rule, null)).toMatchInlineSnapshot(`
      [
        {
          "message": "custom",
          "reason": "field not null",
        },
      ]
    `);
  });

  it('array', () => {
    const rule: Rule<number[]> = {type: 'array', items: {type: 'number'}};

    expect(cc(rule, [1])).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, undefined)).toMatchInlineSnapshot(`
      [
        {
          "message": "Required to be an array.",
          "reason": "array",
        },
      ]
    `);
    expect(cc(rule, '')).toMatchInlineSnapshot(`
      [
        {
          "message": "Required to be an array.",
          "reason": "array",
        },
      ]
    `);

    rule.messages = {array: 'custom'};

    expect(cc(rule, '')).toMatchInlineSnapshot(`
      [
        {
          "message": "custom",
          "reason": "array",
        },
      ]
    `);
  });

  it('array null', () => {
    const rule: Rule<number[] | null> = {
      type: 'array',
      items: {type: 'number'},
      nullable: true,
    };

    expect(cc(rule, [1])).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, undefined)).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, null)).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, '')).toMatchInlineSnapshot(`
      [
        {
          "message": "Required to be an array or null.",
          "reason": "array null",
        },
      ]
    `);

    rule.messages = {'array null': 'custom'};

    expect(cc(rule, '')).toMatchInlineSnapshot(`
      [
        {
          "message": "custom",
          "reason": "array null",
        },
      ]
    `);
  });

  it('array min negative error', () => {
    const rule: Rule<number[]> = {
      type: 'array',
      items: {type: 'number'},
      min: -2,
    };

    expect(() => cc(rule, [])).toThrow(/Negative min/);
  });

  it('array empty', () => {
    const rule: Rule<number[]> = {
      type: 'array',
      items: {type: 'number'},
      min: 1,
    };

    expect(cc(rule, [1])).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, [])).toMatchInlineSnapshot(`
      [
        {
          "message": "Required field cannot be left empty.",
          "reason": "array empty",
        },
      ]
    `);

    rule.messages = {'array empty': 'custom'};

    expect(cc(rule, [])).toMatchInlineSnapshot(`
      [
        {
          "message": "custom",
          "reason": "array empty",
        },
      ]
    `);
  });

  it('array min greater error', () => {
    const rule: Rule<number[]> = {
      type: 'array',
      items: {type: 'number'},
      min: 0,
      max: -2,
    };

    expect(() => cc(rule, '')).toThrow(/min .+ greater/);
  });

  it('array exact', () => {
    const rule: Rule<number[]> = {
      type: 'array',
      items: {type: 'number'},
      min: 2,
      max: 2,
    };

    expect(cc(rule, [1, 2])).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, [1])).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "max": 2,
          },
          "message": "The array length must be exactly 2 items.",
          "reason": "array exact",
        },
      ]
    `);

    rule.messages = {'array exact': 'custom {max}'};

    expect(cc(rule, [1])).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "max": 2,
          },
          "message": "custom 2",
          "reason": "array exact",
        },
      ]
    `);
  });

  it('array range', () => {
    const rule: Rule<number[]> = {
      type: 'array',
      items: {type: 'number'},
      min: 2,
      max: 4,
    };

    expect(cc(rule, [1, 2])).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, [1, 2, 3, 4])).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, [1])).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "max": 4,
            "min": 2,
          },
          "message": "Required to be between 2 and 4 items in length.",
          "reason": "array range",
        },
      ]
    `);
    expect(cc(rule, [1, 2, 3, 4, 5])).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "max": 4,
            "min": 2,
          },
          "message": "Required to be between 2 and 4 items in length.",
          "reason": "array range",
        },
      ]
    `);

    rule.messages = {'array range': 'custom {min} {max}'};

    expect(cc(rule, [1])).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "max": 4,
            "min": 2,
          },
          "message": "custom 2 4",
          "reason": "array range",
        },
      ]
    `);
  });

  it('array min', () => {
    const rule: Rule<number[]> = {
      type: 'array',
      items: {type: 'number'},
      min: 2,
    };

    expect(cc(rule, [1, 2])).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, [1])).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "min": 2,
          },
          "message": "Required to be a minimum of 2 items in length.",
          "reason": "array min",
        },
      ]
    `);

    rule.messages = {'array min': 'custom {min}'};

    expect(cc(rule, [1])).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "min": 2,
          },
          "message": "custom 2",
          "reason": "array min",
        },
      ]
    `);
  });

  it('array max negative error', () => {
    const rule: Rule<number[]> = {
      type: 'array',
      items: {type: 'number'},
      max: -2,
    };

    expect(() => cc(rule, '')).toThrow(/Negative max/);
  });

  it('array max', () => {
    const rule: Rule<number[]> = {
      type: 'array',
      items: {type: 'number'},
      max: 3,
    };

    expect(cc(rule, [1, 2, 3])).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, [1, 2, 3, 4])).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "max": 3,
          },
          "message": "Exceeds maximum length of 3 items.",
          "reason": "array max",
        },
      ]
    `);

    rule.messages = {'array max': 'custom {max}'};

    expect(cc(rule, [1, 2, 3, 4])).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "max": 3,
          },
          "message": "custom 3",
          "reason": "array max",
        },
      ]
    `);
  });

  it('array items', () => {
    const rule: Rule<number[]> = {
      type: 'array',
      items: {type: 'number', min: 0},
    };

    expect(cc(rule, [1, 2, 3])).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, [-1, -2])).toMatchInlineSnapshot(`
      [
        {
          "location": "[0]",
          "message": "Required to be a positive number.",
          "reason": "number positive",
        },
        {
          "location": "[1]",
          "message": "Required to be a positive number.",
          "reason": "number positive",
        },
      ]
    `);
  });

  it('rejects non-numeric limits', () => {
    const items = {type: 'number'};
    for (const bad of ['x', Number.NaN, Infinity]) {
      expect(() =>
        cc({type: 'array', items, min: bad} as unknown as Rule<number[]>, []),
      ).toThrow(/Invalid min/);
      expect(() =>
        cc({type: 'array', items, max: bad} as unknown as Rule<number[]>, []),
      ).toThrow(/Invalid max/);
    }
  });

  it('min 0 allows empty', () => {
    expect(
      cc<number[]>({type: 'array', items: {type: 'number'}, min: 0}, []),
    ).toEqual([]);
  });

  it('no items accepts anything', () => {
    expect(cc({type: 'array'} as Rule<unknown[]>, [1, 'a', null])).toEqual([]);
  });

  it('nullable with items', () => {
    const rule: Rule<number[] | null> = {
      type: 'array',
      nullable: true,
      items: {type: 'number'},
    };

    expect(cc(rule, null)).toEqual([]);
    expect(cc(rule, ['a'])[0].location).toBe('[0]');
  });

  it('length violation skips items', () => {
    const rule: Rule<number[]> = {
      type: 'array',
      max: 1,
      items: {type: 'number'},
    };

    expect(cc(rule, ['a', 'b']).map((v) => v.reason)).toEqual(['array max']);
  });

  it('nested array locations', () => {
    const rule: Rule<number[][]> = {
      type: 'array',
      items: {type: 'array', items: {type: 'number'}},
    };

    expect(cc(rule, [[1], [1, 'x']])[0].location).toBe('[1][1]');
  });

  it('object items locations', () => {
    const rule: Rule<{a: number}[]> = {
      type: 'array',
      items: {type: 'object', properties: {a: {type: 'number'}}, required: []},
    };

    expect(cc(rule, [{a: 1}, {a: 'x'}])[0].location).toBe('[1].a');
  });
});

function cc<T>(rule: Rule<T>, input: unknown) {
  const check = compile(rule);
  const violations: Violation[] = [];
  check(input as T, violations);
  return violations;
}
