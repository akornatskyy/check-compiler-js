import {DefaultBuilder} from './builder';
import {type Check, Compiler} from './compiler';
import {arrayRuleBuilder} from './rules/array';
import {booleanRuleBuilder} from './rules/boolean';
import {numberRuleBuilder} from './rules/number';
import {objectRuleBuilder} from './rules/object';
import {stringRuleBuilder} from './rules/string';
import {type Rule} from './types';

export type {Check} from './compiler';
export type {Rule, Violation} from './types';

const COMPILER = new Compiler(
  new DefaultBuilder([
    booleanRuleBuilder,
    numberRuleBuilder,
    stringRuleBuilder,
    objectRuleBuilder,
    arrayRuleBuilder,
  ]),
);

export function compile<T>(rule: Rule<T>, location?: string): Check<T> {
  return COMPILER.compile(rule, location);
}
