import { build } from './build.js';
import { treat } from './treat.js';
import { rest } from './rest.js';
import { explore } from './explore.js';
import { fortify } from './fortify.js';
export const ACTIONS = [explore,build,treat,rest,fortify];
export const getAction = id => ACTIONS.find(action => action.id === id);
// 每个行动模块后续独立加入成本、效果、随机事件等规则。
