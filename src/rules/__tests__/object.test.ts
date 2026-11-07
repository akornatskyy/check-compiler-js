/* eslint-disable @typescript-eslint/no-empty-object-type */
/* eslint-disable unicorn/no-useless-undefined */
import {compile} from '../..';
import {type Builder} from '../../builder';
import {type Rule, type Violation} from '../../types';
import {buildRuleObject} from '../object';

describe('rule object', () => {
  it('unexpected rule', () => {
    const rule = {type: 'string'} as unknown as Rule<{}>;

    expect(() => buildRuleObject({} as Builder, rule)).toThrow(/Unexpected/);
  });

  it('nullable', () => {
    const rule: Rule<{} | null> = {
      type: 'object',
      nullable: true,
    };

    expect(cc(rule, undefined)).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, null)).toMatchInlineSnapshot(`[]`);
  });

  it('object not null', () => {
    const rule: Rule<{}> = {type: 'object'};

    expect(cc(rule, null)).toMatchInlineSnapshot(`
      [
        {
          "message": "Required object cannot be null.",
          "reason": "object not null",
        },
      ]
    `);

    rule.messages = {'object not null': 'custom'};

    expect(cc(rule, null)).toMatchInlineSnapshot(`
      [
        {
          "message": "custom",
          "reason": "object not null",
        },
      ]
    `);
  });

  it('object', () => {
    const rule: Rule<{}> = {type: 'object'};

    expect(cc(rule, {})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, undefined)).toMatchInlineSnapshot(`
      [
        {
          "message": "Required to be an object.",
          "reason": "object",
        },
      ]
    `);
    expect(cc(rule, 1)).toMatchInlineSnapshot(`
      [
        {
          "message": "Required to be an object.",
          "reason": "object",
        },
      ]
    `);

    rule.messages = {object: 'custom'};

    expect(cc(rule, 1)).toMatchInlineSnapshot(`
      [
        {
          "message": "custom",
          "reason": "object",
        },
      ]
    `);
  });

  it('object null', () => {
    const rule: Rule<{} | null> = {
      type: 'object',
      nullable: true,
    };

    expect(cc(rule, {})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, undefined)).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, null)).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, 1)).toMatchInlineSnapshot(`
      [
        {
          "message": "Required to be an object or null.",
          "reason": "object null",
        },
      ]
    `);

    rule.messages = {'object null': 'custom'};

    expect(cc(rule, 1)).toMatchInlineSnapshot(`
      [
        {
          "message": "custom",
          "reason": "object null",
        },
      ]
    `);
  });

  it('required', () => {
    const rule: Rule<{
      a: number;
      b: number | null;
      c?: number;
      d?: number | null;
    }> = {
      type: 'object',
      properties: {
        a: {type: 'integer'},
        b: {type: 'number', nullable: true},
        c: {type: 'integer'},
        d: {type: 'number', nullable: true},
      },
      required: ['a', 'b'],
    };

    expect(cc(rule, {})).toMatchInlineSnapshot(`
      [
        {
          "location": "a",
          "message": "Required field cannot be left blank.",
          "reason": "required",
        },
        {
          "location": "b",
          "message": "Required field cannot be left blank.",
          "reason": "required",
        },
      ]
    `);

    rule.messages = {required: 'custom'};

    expect(cc(rule, {})).toMatchInlineSnapshot(`
      [
        {
          "location": "a",
          "message": "custom",
          "reason": "required",
        },
        {
          "location": "b",
          "message": "custom",
          "reason": "required",
        },
      ]
    `);
  });

  it('required properties', () => {
    const rule: Rule<{a: number; b: number | null}> = {
      type: 'object',
      properties: {
        a: {type: 'integer', min: 1},
        b: {type: 'number', nullable: true, min: 2},
      },
      required: ['a', 'b'],
    };

    expect(cc(rule, {a: 1, b: 2})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {a: 0, b: 1})).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "min": 1,
          },
          "location": "a",
          "message": "Required to be greater or equal to 1.",
          "reason": "number min",
        },
        {
          "args": {
            "min": 2,
          },
          "location": "b",
          "message": "Required to be greater or equal to 2.",
          "reason": "number min",
        },
      ]
    `);
  });

  it('optional properties', () => {
    const rule: Rule<{a?: number; b?: number | null}> = {
      type: 'object',
      properties: {
        a: {type: 'integer', min: 1},
        b: {type: 'number', nullable: true, min: 2},
      },
    };

    expect(cc(rule, {a: 1, b: 2})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {a: 0, b: 1})).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "min": 1,
          },
          "location": "a",
          "message": "Required to be greater or equal to 1.",
          "reason": "number min",
        },
        {
          "args": {
            "min": 2,
          },
          "location": "b",
          "message": "Required to be greater or equal to 2.",
          "reason": "number min",
        },
      ]
    `);
  });

  it('undefined/null with required', () => {
    const rule: Rule<{a: number; b: number | null}> = {
      type: 'object',
      properties: {
        a: {type: 'integer', min: 1},
        b: {type: 'number', nullable: true, min: 2},
      },
      required: ['a', 'b'],
    };

    expect(cc(rule, {a: 1, b: 2})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {})).toMatchInlineSnapshot(`
      [
        {
          "location": "a",
          "message": "Required field cannot be left blank.",
          "reason": "required",
        },
        {
          "location": "b",
          "message": "Required field cannot be left blank.",
          "reason": "required",
        },
      ]
    `);
    expect(cc(rule, {a: null, b: null})).toMatchInlineSnapshot(`
      [
        {
          "location": "a",
          "message": "Required field cannot be null.",
          "reason": "field not null",
        },
      ]
    `);
  });

  it('undefined/null with no required', () => {
    const rule: Rule<{a: number; b: number | null}> = {
      type: 'object',
      properties: {
        a: {type: 'integer', min: 1},
        b: {type: 'number', nullable: true, min: 2},
      },
      required: [],
    };

    expect(cc(rule, {a: 1, b: 2})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {a: null, b: null})).toMatchInlineSnapshot(`
      [
        {
          "location": "a",
          "message": "Required field cannot be null.",
          "reason": "field not null",
        },
      ]
    `);
  });

  it('undefined/null with optional', () => {
    const rule: Rule<{a?: number; b?: number | null}> = {
      type: 'object',
      properties: {
        a: {type: 'integer', min: 1},
        b: {type: 'number', nullable: true, min: 2},
      },
    };

    expect(cc(rule, {a: 1, b: 2})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {a: null, b: null})).toMatchInlineSnapshot(`
      [
        {
          "location": "a",
          "message": "Required field cannot be null.",
          "reason": "field not null",
        },
      ]
    `);
  });

  it('value property', () => {
    const rule: Rule<{value?: number}> = {
      type: 'object',
      properties: {
        value: {type: 'integer', min: 1},
      },
    };

    expect(cc(rule, {value: 1})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {value: 0})).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "min": 1,
          },
          "location": "value",
          "message": "Required to be greater or equal to 1.",
          "reason": "number min",
        },
      ]
    `);
  });

  it('keyword property', () => {
    const rule: Rule<{in: number[]}> = {
      type: 'object',
      properties: {
        in: {type: 'array', items: {type: 'integer'}},
      },
      required: ['in'],
    };

    expect(cc(rule, {in: [1]})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {})).toMatchInlineSnapshot(`
      [
        {
          "location": "in",
          "message": "Required field cannot be left blank.",
          "reason": "required",
        },
      ]
    `);
  });

  it('min properties', () => {
    const rule: Rule<Input> = {
      type: 'object',
      properties: {
        labels: {
          type: 'object',
          patternProperties: {
            '^s': {type: 'string'},
          },
          minProperties: 1,
        },
      },
    };

    expect(cc(rule, {labels: {s: ''}})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {labels: {}})).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "minProperties": 1,
          },
          "location": "labels",
          "message": "The number of object properties must be greater or equal to 1.",
          "reason": "pattern object min properties",
        },
      ]
    `);

    rule.properties.labels.messages = {
      'pattern object min properties': 'custom {minProperties}',
    };

    expect(cc(rule, {labels: {}})).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "minProperties": 1,
          },
          "location": "labels",
          "message": "custom 1",
          "reason": "pattern object min properties",
        },
      ]
    `);
  });

  it('min properties negative', () => {
    const rule: Rule<Labels> = {type: 'object', minProperties: -1};

    expect(() => cc(rule, {})).toThrow(/min/);
  });

  it('max properties', () => {
    const rule: Rule<Input> = {
      type: 'object',
      properties: {
        labels: {
          type: 'object',
          patternProperties: {
            '^s': {type: 'string'},
          },
          maxProperties: 1,
        },
      },
    };

    expect(cc(rule, {labels: {}})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {labels: {s1: '', s2: ''}})).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "maxProperties": 1,
          },
          "location": "labels",
          "message": "Exceeds maximum number of allowed object properties 1.",
          "reason": "pattern object max properties",
        },
      ]
    `);

    rule.properties.labels.messages = {
      'pattern object max properties': 'custom {maxProperties}',
    };

    expect(cc(rule, {labels: {s1: '', s2: ''}})).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "maxProperties": 1,
          },
          "location": "labels",
          "message": "custom 1",
          "reason": "pattern object max properties",
        },
      ]
    `);
  });

  it('max properties negative', () => {
    const rule: Rule<Labels> = {type: 'object', maxProperties: -1};

    expect(() => cc(rule, {})).toThrow(/max/);
  });

  it('min max properties', () => {
    const rule: Rule<Input> = {
      type: 'object',
      properties: {
        labels: {
          type: 'object',
          patternProperties: {
            '^s': {type: 'string'},
          },
          minProperties: 1,
          maxProperties: 2,
        },
      },
    };

    expect(cc(rule, {labels: {s2: ''}})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {labels: {}})).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "minProperties": 1,
          },
          "location": "labels",
          "message": "The number of object properties must be greater or equal to 1.",
          "reason": "pattern object min properties",
        },
      ]
    `);
    expect(cc(rule, {labels: {s1: '', s2: '', s3: ''}})).toMatchInlineSnapshot(`
      [
        {
          "args": {
            "maxProperties": 2,
          },
          "location": "labels",
          "message": "Exceeds maximum number of allowed object properties 2.",
          "reason": "pattern object max properties",
        },
      ]
    `);
  });

  it('max properties greater max', () => {
    const rule: Rule<Labels> = {
      type: 'object',
      minProperties: 1,
      maxProperties: 0,
    };

    expect(() => cc(rule, {})).toThrow(/min.+greater/);
  });

  it('pattern properties nested', () => {
    const rule: Rule<Input> = {
      type: 'object',
      properties: {
        labels: {
          type: 'object',
          patternProperties: {
            '^s': {type: 'string', min: 1},
          },
        },
      },
    };

    expect(cc(rule, {labels: {s: 'x'}})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {labels: {s1: ''}})).toMatchInlineSnapshot(`
      [
        {
          "location": "labels["s1"]",
          "message": "Required field cannot be left blank.",
          "reason": "string blank",
        },
      ]
    `);
  });

  it('additional properties', () => {
    const rule: Rule<{name: string; age: number}> = {
      type: 'object',
      properties: {
        name: {type: 'string'},
        age: {type: 'number'},
      },
      required: ['name'],
      additionalProperties: false,
    };

    expect(cc(rule, {name: 'a'})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {name: 'a', age: 45})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {name: 'a', x: '123'})).toMatchInlineSnapshot(`
      [
        {
          "location": "["x"]",
          "message": "Required to not have any additional properties.",
          "reason": "object no additional properties",
        },
      ]
    `);
    expect(cc(rule, {name: 'a', age: 45, x: '123'})).toMatchInlineSnapshot(`
      [
        {
          "location": "["x"]",
          "message": "Required to not have any additional properties.",
          "reason": "object no additional properties",
        },
      ]
    `);

    rule.messages = {'object no additional properties': 'custom'};

    expect(cc(rule, {name: 'a', x: '123'})).toMatchInlineSnapshot(`
      [
        {
          "location": "["x"]",
          "message": "custom",
          "reason": "object no additional properties",
        },
      ]
    `);
  });

  it('additional properties with value property', () => {
    const rule: Rule<{name: string; value: string}> = {
      type: 'object',
      properties: {
        name: {type: 'string'},
        value: {type: 'string'},
      },
      required: ['name'],
      additionalProperties: false,
    };

    expect(cc(rule, {name: 'a'})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {name: 'a', value: 'abc'})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {name: 'a', x: 1})).toMatchInlineSnapshot(`
      [
        {
          "location": "["x"]",
          "message": "Required to not have any additional properties.",
          "reason": "object no additional properties",
        },
      ]
    `);
    expect(cc(rule, {name: 'a', value: '1', x: 1})).toMatchInlineSnapshot(`
      [
        {
          "location": "["x"]",
          "message": "Required to not have any additional properties.",
          "reason": "object no additional properties",
        },
      ]
    `);
  });

  it('additional properties nested with value property', () => {
    const rule: Rule<{name: string; value: {a: number}}> = {
      type: 'object',
      properties: {
        name: {type: 'string'},
        value: {
          type: 'object',
          properties: {
            a: {type: 'number'},
          },
          required: [],
          additionalProperties: false,
        },
      },
      required: ['name'],
    };

    expect(cc(rule, {name: 'a'})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {name: 'a', x: 1})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {name: 'a', value: {a: 1}})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {name: 'a', value: {x: 1}})).toMatchInlineSnapshot(`
      [
        {
          "location": "value["x"]",
          "message": "Required to not have any additional properties.",
          "reason": "object no additional properties",
        },
      ]
    `);
    expect(cc(rule, {name: 'a', value: {a: 1, x: 2}})).toMatchInlineSnapshot(`
      [
        {
          "location": "value["x"]",
          "message": "Required to not have any additional properties.",
          "reason": "object no additional properties",
        },
      ]
    `);
  });

  it('additional properties with object', () => {
    const rule: Rule<Input> = {
      type: 'object',
      properties: {
        labels: {
          type: 'object',
        },
      },
      additionalProperties: false,
    };

    expect(cc(rule, {labels: {s: '', x: 1}})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {x: 1})).toMatchInlineSnapshot(`
      [
        {
          "location": "["x"]",
          "message": "Required to not have any additional properties.",
          "reason": "object no additional properties",
        },
      ]
    `);
  });

  it('additional properties with pattern properties', () => {
    const rule: Rule<Input> = {
      type: 'object',
      properties: {
        labels: {
          type: 'object',
          patternProperties: {
            '^s': {type: 'string'},
          },
          additionalProperties: false,
        },
      },
    };

    expect(cc(rule, {labels: {s: ''}})).toMatchInlineSnapshot(`[]`);
    expect(cc(rule, {labels: {s: '', x: ''}})).toMatchInlineSnapshot(`
      [
        {
          "location": "labels["x"]",
          "message": "Required to not have any additional properties.",
          "reason": "object no additional properties",
        },
      ]
    `);
  });

  it('max properties 0', () => {
    const rule: Rule<{}> = {type: 'object', maxProperties: 0};

    expect(cc(rule, {})).toEqual([]);
    expect(cc(rule, {a: 1})).toHaveLength(1);
  });

  it('array is not an object', () => {
    expect(cc({type: 'object'} as Rule<{}>, [])).toHaveLength(1);
  });

  it('slash in pattern', () => {
    const rule: Rule<Labels> = {
      type: 'object',
      patternProperties: {'a/b': {type: 'string'}},
    };

    expect(cc(rule, {'a/b': ''})).toEqual([]);
    expect(cc(rule, {'a/b': 1})).toHaveLength(1);
  });

  it('rejects non-numeric property limits', () => {
    for (const bad of ['x', Number.NaN, Infinity]) {
      expect(() =>
        cc({type: 'object', minProperties: bad} as unknown as Rule<{}>, {}),
      ).toThrow(/Invalid/);
      expect(() =>
        cc({type: 'object', maxProperties: bad} as unknown as Rule<{}>, {}),
      ).toThrow(/Invalid/);
    }
  });

  it('first matching pattern wins', () => {
    const rule: Rule<Labels> = {
      type: 'object',
      patternProperties: {'^a': {type: 'string'}, '^ab': {type: 'number'}},
    };

    expect(cc(rule, {ab: 's'})).toEqual([]);
    expect(cc(rule, {ab: 1})).toHaveLength(1);
  });

  it('declared properties skip additional check', () => {
    const rule: Rule<{a?: string} & Labels> = {
      type: 'object',
      properties: {a: {type: 'string'}},
      patternProperties: {'^s': {type: 'string'}},
      additionalProperties: false,
    };

    expect(cc(rule, {a: 'x', s1: 'y'})).toEqual([]);
    expect(cc(rule, {a: 'x', z: 'y'})).toHaveLength(1);
  });

  it('required with min/max properties', () => {
    const rule: Rule<{a: string} & Labels> = {
      type: 'object',
      properties: {a: {type: 'string'}},
      required: ['a'],
      minProperties: 2,
      maxProperties: 3,
    };

    expect(cc(rule, {a: 'x', b: 1})).toEqual([]);
    expect(cc(rule, {a: 'x'})[0].reason).toBe('pattern object min properties');
    expect(cc(rule, {})[0].reason).toBe('required');
  });

  it('special characters in property names', () => {
    const rule: Rule<{'${x}'?: string; 'a"b'?: string}> = {
      type: 'object',
      properties: {'${x}': {type: 'string'}, 'a"b': {type: 'string'}},
    };

    expect(cc(rule, {'${x}': 1})[0].location).toBe('${x}');
    expect(cc(rule, {'a"b': 1})[0].location).toBe('a"b');
  });
});

type Labels = {[key: string]: unknown}; // & {x2: string};
type Input = {labels?: Labels};

function cc<T>(rule: Rule<T>, input: unknown) {
  const check = compile(rule);
  const violations: Violation[] = [];
  check(input as T, violations);
  return violations;
}
