import {assertNumber, type Builder, type RuleBuilder} from '../builder';
import {type Rule} from '../types';

export function buildRuleObject<T>(builder: Builder, rule: Rule<T>): string {
  if (rule.type !== 'object') {
    throw new Error(`Unexpected "${rule.type}" rule.`);
  }

  const {properties, required, nullable, messages} = rule;
  const src: string[] = [];
  if (nullable) {
    src.push(`
    if (value !== undefined && value !== null) {`);
  } else {
    src.push(`
    if (value === null) {
      ${builder.addViolation({
        reason: 'object not null',
        message:
          messages?.['object not null'] ?? 'Required object cannot be null.',
      })}
    }
    else {`);
  }

  src.push(`
      const __o = value;
      if (typeof value !== "object" || Array.isArray(value)) {
        ${builder.addViolation(
          nullable
            ? {
                reason: 'object null',
                message:
                  messages?.['object null'] ??
                  'Required to be an object or null.',
              }
            : {
                reason: 'object',
                message: messages?.['object'] ?? 'Required to be an object.',
              },
        )}
      }
      else {`);
  if (required && required.length > 0) {
    src.push(`
        let ok = true;`);
    for (const r of required) {
      const location = String(r);
      const name = `__o[${JSON.stringify(location)}]`;
      src.push(`
        if (${name} === undefined) {
          ok = false;
          ${builder.addViolation({
            location,
            reason: 'required',
            message:
              messages?.['required'] ?? 'Required field cannot be left blank.',
          })}
        }
        `);
    }

    src.push(`
        if (ok) {`);
  }

  if (properties) {
    for (const [name, value] of Object.entries(properties)) {
      const inner = builder.build(value as Rule<unknown>, name);
      if (inner) {
        src.push(`
  {
    const value = __o[${JSON.stringify(name)}];`);

        const optional = !required || !required.includes(name as never);
        if (optional) {
          src.push(`
    if (value !== undefined) {
      `);
        }

        src.push(inner);

        if (optional) {
          src.push(`
    } /* if (value !== undefined) */`);
        }

        src.push(`
  }`);
      }
    }
  }

  const {minProperties, maxProperties} = rule;
  assertNumber('minProperties', minProperties);
  assertNumber('maxProperties', maxProperties);

  if (minProperties !== undefined && minProperties < 0) {
    throw new Error('Negative object min properties.');
  }

  if (maxProperties !== undefined && maxProperties < 0) {
    throw new Error('Negative object max properties.');
  }

  if (
    minProperties !== undefined &&
    maxProperties !== undefined &&
    minProperties > maxProperties
  ) {
    throw new Error('Object min properties is greater than max.');
  }

  const {patternProperties, additionalProperties} = rule;
  if (
    minProperties !== undefined ||
    maxProperties !== undefined ||
    patternProperties ||
    additionalProperties === false
  ) {
    src.push(`
  const __keys = Object.keys(value);`);
  }

  if (minProperties !== undefined && minProperties > 0) {
    src.push(`
  if (__keys.length < ${minProperties}) {
    ${builder.addViolation({
      reason: 'pattern object min properties',
      message:
        messages?.['pattern object min properties']?.replace(
          '{minProperties}',
          minProperties.toString(),
        ) ??
        'The number of object properties must be greater ' +
          `or equal to ${minProperties}.`,
      args: {minProperties},
    })}
  }
  else {`);
  }

  if (maxProperties !== undefined) {
    src.push(`
    if (__keys.length > ${maxProperties}) {
      ${builder.addViolation({
        reason: 'pattern object max properties',
        message:
          messages?.['pattern object max properties']?.replace(
            '{maxProperties}',
            maxProperties.toString(),
          ) ??
          'Exceeds maximum number of allowed object ' +
            `properties ${maxProperties}.`,
        args: {maxProperties},
      })}
    }
    else {`);
  }

  if (patternProperties || additionalProperties === false) {
    src.push(`
      for (const __k of __keys) {`);
    if (properties) {
      const keys = Object.keys(properties);
      if (keys.length > 0) {
        src.push(`
        if (${keys.map((p) => `__k === ${JSON.stringify(p)}`).join(' || ')}) {
            continue;
        }
        `);
      }
    }

    if (patternProperties) {
      src.push(`
        /* pattern properties */
      `);
      for (const [pattern, value] of Object.entries(patternProperties)) {
        src.push(`
        if (${new RegExp(pattern)}.test(__k)) {
          const value = __o[__k];
          ${builder.build(value as Rule<unknown>, '`[${JSON.stringify(__k)}]`')}

          continue;
        }
        `);
      }
    }

    if (additionalProperties === false) {
      src.push(`
          ${builder.addViolation({
            reason: 'object no additional properties',
            message:
              messages?.['object no additional properties'] ??
              `Required to not have any additional properties.`,
            location: '`[${JSON.stringify(__k)}]`',
          })}`);
    }

    src.push(`
      } /* for __keys */`);
  }

  if (maxProperties !== undefined) {
    src.push(`
    } /* if max properties */`);
  }

  if (minProperties !== undefined && minProperties > 0) {
    src.push(`
  } /* if min properties */`);
  }

  if (required && required.length > 0) {
    src.push(`
        } /* if ok */`);
  }

  src.push(`
      }
    }`);

  return src.join('');
}

export const objectRuleBuilder: RuleBuilder = {
  types: ['object'],
  build: buildRuleObject,
};
