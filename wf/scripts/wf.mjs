#!/usr/bin/env node

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import yaml from 'js-yaml';

const WF_DIR = '.claude';
const WORKFLOWS_DIR = join(WF_DIR, 'workflows');
const RUNS_DIR = join(WF_DIR, 'wf-runs');

// ─── 工具函数 ────────────────────────────────────────────

function findProjectRoot(startDir = process.cwd()) {
  let dir = startDir;
  for (let i = 0; i < 20; i++) {
    if (existsSync(join(dir, WF_DIR))) return dir;
    const parent = resolve(dir, '..');
    if (parent === dir) break;
    dir = parent;
  }
  return process.cwd();
}

function loadWorkflow(name) {
  const root = findProjectRoot();
  const yamlPath = join(root, WORKFLOWS_DIR, `${name}.yaml`);
  const ymlPath = join(root, WORKFLOWS_DIR, `${name}.yml`);
  const filePath = existsSync(yamlPath) ? yamlPath : ymlPath;
  if (!existsSync(filePath)) {
    error(`Workflow "${name}" not found. Looked in ${join(root, WORKFLOWS_DIR)}`);
  }
  return yaml.load(readFileSync(filePath, 'utf-8'));
}

function loadRun(runId) {
  const root = findProjectRoot();
  const filePath = join(root, RUNS_DIR, `${runId}.json`);
  if (!existsSync(filePath)) error(`Run "${runId}" not found`);
  return JSON.parse(readFileSync(filePath, 'utf-8'));
}

function saveRun(runId, data) {
  const root = findProjectRoot();
  const dir = join(root, RUNS_DIR);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${runId}.json`), JSON.stringify(data, null, 2));
}

function generateRunId() {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 6);
  return `run_${ts}_${rand}`;
}

function output(obj) {
  console.log(JSON.stringify(obj, null, 2));
}

function error(msg) {
  console.error(JSON.stringify({ error: msg }));
  process.exit(1);
}

// ─── 校验引擎 ────────────────────────────────────────────

function validateRules(rules, state) {
  const issues = [];
  const suggestions = [];
  let allPassed = true;

  for (const rule of rules) {
    const value = state[rule.field];
    const fieldName = rule.field;
    let passed = false;

    switch (rule.check) {
      case 'notEmpty':
        passed = value !== undefined && value !== null && value !== '';
        break;
      case 'minLength':
        passed = value !== undefined && String(value).length >= rule.value;
        break;
      case 'gte':
        passed = value !== undefined && Number(value) >= rule.value;
        break;
      case 'lte':
        passed = value !== undefined && Number(value) <= rule.value;
        break;
      case 'isTrue':
        passed = value === true;
        break;
      case 'contains':
        passed = value !== undefined && String(value).includes(rule.value);
        break;
      case 'match':
        passed = value !== undefined && new RegExp(rule.value).test(String(value));
        break;
      default:
        passed = true;
    }

    if (!passed) {
      allPassed = false;
      const actual = value === undefined ? 'undefined' :
        typeof value === 'string' ? `"${value.slice(0, 50)}"` :
        JSON.stringify(value);
      const issue = rule.message || `${fieldName} 未满足 ${rule.check} 条件，期望 ${rule.value ?? '有效值'}，实际 ${actual}`;
      issues.push(issue);
      suggestions.push(rule.suggestion || `${fieldName}: 期望 ${rule.check} ${rule.value ?? '有效值'}，当前 ${actual}`);
    }
  }

  return { passed: allPassed, issues, suggestions };
}

// ─── 表达式求值 ──────────────────────────────────────────

function evaluateCondition(expr, state) {
  if (expr === 'default') return true;

  const cleaned = expr.trim();

  // 处理 && 和 ||
  if (cleaned.includes('||')) {
    return cleaned.split('||').some(part => evaluateCondition(part, state));
  }
  if (cleaned.includes('&&')) {
    return cleaned.split('&&').every(part => evaluateCondition(part, state));
  }

  // 解析单个比较：field op value
  const ops = ['==', '!=', '>=', '<=', '>', '<'];
  for (const op of ops) {
    if (cleaned.includes(op)) {
      const idx = cleaned.indexOf(op);
      const left = cleaned.slice(0, idx).trim();
      const right = cleaned.slice(idx + op.length).trim();
      const leftVal = resolveValue(left, state);
      const rightVal = resolveValue(right, state);
      return compare(leftVal, rightVal, op);
    }
  }

  // 单个布尔字段
  const val = resolveValue(cleaned, state);
  return val === true;
}

function resolveValue(token, state) {
  const trimmed = token.trim();
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === 'undefined' || trimmed === 'null') return undefined;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  if (/^["']/.test(trimmed) && /["']$/.test(trimmed)) return trimmed.slice(1, -1);
  if (state && trimmed in state) return state[trimmed];
  return trimmed;
}

function compare(left, right, op) {
  switch (op) {
    case '==': return left == right;
    case '!=': return left != right;
    case '>': return left > right;
    case '<': return left < right;
    case '>=': return left >= right;
    case '<=': return left <= right;
    default: return false;
  }
}

// ─── 路由求值 ────────────────────────────────────────────

function evaluateRoutes(routes, state) {
  for (const route of routes) {
    if (evaluateCondition(route.condition, state)) {
      return route;
    }
  }
  return null;
}

// ─── 副作用 ──────────────────────────────────────────────

function applySideEffects(effects, state) {
  if (!effects) return;
  for (const [field, delta] of Object.entries(effects)) {
    if (typeof delta === 'string' && delta.startsWith('+')) {
      state[field] = (state[field] || 0) + Number(delta.slice(1));
    } else if (typeof delta === 'string' && delta.startsWith('-')) {
      state[field] = (state[field] || 0) - Number(delta.slice(1));
    } else {
      state[field] = delta;
    }
  }
}

// ─── 合并 output 到 state ───────────────────────────────

function mergeOutput(output, state, stateSchema) {
  for (const [key, value] of Object.entries(output)) {
    if (!(key in state)) continue;
    const schema = stateSchema[key];
    if (schema && schema.reducer === 'sum' && typeof state[key] === 'number' && typeof value === 'number') {
      state[key] = state[key] + value;
    } else if (value !== undefined) {
      state[key] = value;
    }
  }
}

// ─── 命令实现 ────────────────────────────────────────────

function cmdList() {
  const root = findProjectRoot();
  const wfDir = join(root, WORKFLOWS_DIR);
  const runsDir = join(root, RUNS_DIR);

  const workflows = [];
  if (existsSync(wfDir)) {
    for (const f of readdirSync(wfDir)) {
      if (f.endsWith('.yaml') || f.endsWith('.yml')) {
        try {
          const wf = yaml.load(readFileSync(join(wfDir, f), 'utf-8'));
          workflows.push({
            name: wf.name,
            steps: wf.steps?.length || 0,
            description: wf.description || '',
          });
        } catch { /* skip invalid */ }
      }
    }
  }

  const activeRuns = [];
  if (existsSync(runsDir)) {
    for (const f of readdirSync(runsDir)) {
      if (!f.endsWith('.json')) continue;
      try {
        const run = JSON.parse(readFileSync(join(runsDir, f), 'utf-8'));
        if (run.status === 'running') {
          activeRuns.push({
            runId: run.runId,
            workflow: run.workflow,
            currentStep: run.currentStep,
            status: run.status,
          });
        }
      } catch { /* skip invalid */ }
    }
  }

  output({ workflows, activeRuns });
}

function cmdStart(workflowName, inputJson) {
  const wf = loadWorkflow(workflowName);
  let input;
  try {
    input = JSON.parse(inputJson);
  } catch {
    error('Invalid JSON input');
  }

  // 验证 required 字段
  const state = {};
  if (wf.state) {
    for (const [key, schema] of Object.entries(wf.state)) {
      if (schema.required && !(key in input)) {
        error(`Missing required field: ${key}`);
      }
      state[key] = key in input ? input[key] : (schema.default ?? '');
    }
  }

  if (!wf.steps || wf.steps.length === 0) {
    error('Workflow has no steps');
  }

  const runId = generateRunId();
  const run = {
    runId,
    workflow: workflowName,
    status: 'running',
    currentStep: wf.steps[0].id,
    completedSteps: [],
    state,
    history: [],
    loops: {},
  };

  // 初始化循环计数器
  for (const step of wf.steps) {
    if (step.loop) {
      run.loops[step.loop.counter] = {
        current: state[step.loop.counter] || 0,
        max: step.loop.max,
        onExhaust: step.loop.onExhaust || 'pass',
      };
    }
  }

  saveRun(runId, run);

  output({
    runId,
    workflow: workflowName,
    currentStep: run.currentStep,
    status: 'running',
  });
}

function cmdCheck(runId, step) {
  const run = loadRun(runId);

  if (run.status !== 'running') {
    output({
      allowed: false,
      reason: `流程已${run.status}`,
      currentStep: run.currentStep,
      completedSteps: run.completedSteps,
    });
    return;
  }

  if (!step) {
    output({
      allowed: true,
      currentStep: run.currentStep,
      completedSteps: run.completedSteps,
      loops: run.loops,
    });
    return;
  }

  const allowed = step === run.currentStep;
  output({
    allowed,
    ...(allowed ? {} : { reason: `当前步骤 ${run.currentStep} 未完成，不能跳到 ${step}` }),
    currentStep: run.currentStep,
    completedSteps: run.completedSteps,
  });
}

function cmdSubmit(runId, outputJson) {
  const run = loadRun(runId);

  if (run.status !== 'running') {
    error(`流程已${run.status}，不能再提交`);
  }

  let outputData;
  try {
    outputData = JSON.parse(outputJson);
  } catch {
    error('Invalid JSON output');
  }

  // 加载 workflow 获取当前步骤定义
  const wf = loadWorkflow(run.workflow);
  const currentStepDef = wf.steps.find(s => s.id === run.currentStep);
  if (!currentStepDef) {
    error(`Step "${run.currentStep}" not found in workflow`);
  }

  // 合并 output 到 state
  mergeOutput(outputData, run.state, wf.state || {});

  // 执行校验
  const rules = currentStepDef.validate?.rules || [];
  const result = validateRules(rules, run.state);

  let passed = result.passed;
  let nextStep = null;
  let loopInfo = null;

  if (!passed) {
    // 检查循环
    const loop = currentStepDef.loop;
    if (loop) {
      const counter = loop.counter;
      const current = run.loops[counter]?.current || 0;
      const max = loop.max;

      if (current >= max) {
        // 循环耗尽
        if (loop.onExhaust === 'pass') {
          passed = true;
          result.issues.push(`（降级通过：循环已达上限 ${max} 次）`);
        } else {
          // onExhaust = fail
          run.status = 'failed';
          saveRun(runId, run);
          output({
            passed: false,
            nextStep: null,
            status: 'failed',
            issues: result.issues,
            suggestions: result.suggestions,
          });
          return;
        }
      }
    }

    // 如果仍然不通过，尝试路由到回退步骤
    if (!passed && currentStepDef.routes) {
      const route = evaluateRoutes(currentStepDef.routes, run.state);
      if (route && route.next !== run.currentStep) {
        // 应用副作用
        applySideEffects(route.sideEffects, run.state);
        // 更新循环计数器
        if (route.sideEffects) {
          for (const [field] of Object.entries(route.sideEffects)) {
            if (run.loops[field]) {
              run.loops[field].current = run.state[field] || 0;
            }
          }
        }
        nextStep = route.next;
        loopInfo = buildLoopInfo(run, currentStepDef);
      }
    }
  }

  if (passed) {
    // 匹配路由找下一步
    if (currentStepDef.routes) {
      const route = evaluateRoutes(currentStepDef.routes, run.state);
      if (route) {
        nextStep = route.next;
        applySideEffects(route.sideEffects, run.state);
      }
    }
    if (!nextStep) {
      nextStep = currentStepDef.next || 'END';
    }
  }

  // 记录历史
  run.history.push({
    step: run.currentStep,
    submittedAt: new Date().toISOString(),
    passed,
    output: outputData,
  });

  // 更新状态
  if (nextStep === 'END' && passed) {
    run.status = 'completed';
    run.completedSteps.push(run.currentStep);
  } else if (nextStep && passed) {
    run.completedSteps.push(run.currentStep);
    run.currentStep = nextStep;
  } else if (nextStep && !passed) {
    // 回退：当前步骤不算完成
    run.currentStep = nextStep;
  }
  // 如果不通过且没有 nextStep，保持当前步骤

  saveRun(runId, run);

  const response = {
    passed,
    ...(nextStep ? { nextStep } : {}),
    ...(run.status !== 'running' ? { status: run.status } : {}),
    issues: result.issues,
    suggestions: result.suggestions,
    ...(loopInfo ? { loopInfo } : {}),
  };

  if (run.status === 'completed') {
    response.summary = {
      totalSteps: wf.steps.length,
      completedSteps: run.completedSteps.length,
      totalSubmissions: run.history.length,
    };
  }

  output(response);
}

function buildLoopInfo(run, stepDef) {
  if (!stepDef.loop) return null;
  const counter = stepDef.loop.counter;
  const loop = run.loops[counter];
  if (!loop) return null;
  return {
    counter,
    current: loop.current,
    max: loop.max,
    roundsRemaining: Math.max(0, loop.max - loop.current),
  };
}

// ─── CLI 入口 ────────────────────────────────────────────

const [,, command, ...args] = process.argv;

switch (command) {
  case 'list':
    cmdList();
    break;

  case 'start': {
    const workflowName = args[0];
    const inputIdx = args.indexOf('--input');
    if (!workflowName) error('Usage: wf.mjs start <workflow> --input \'<json>\'');
    if (inputIdx === -1 || !args[inputIdx + 1]) error('Missing --input');
    cmdStart(workflowName, args[inputIdx + 1]);
    break;
  }

  case 'check': {
    const runId = args[0];
    const step = args[1];
    if (!runId) error('Usage: wf.mjs check <runId> [step]');
    cmdCheck(runId, step);
    break;
  }

  case 'submit': {
    const runId = args[0];
    const outputJson = args[1];
    if (!runId || !outputJson) error('Usage: wf.mjs submit <runId> \'<json>\'');
    cmdSubmit(runId, outputJson);
    break;
  }

  default:
    error(`Unknown command "${command}". Usage: wf.mjs <list|start|check|submit>`);
}
