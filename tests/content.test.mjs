import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createAnswers } from '../src/modules/chatAnswers.js';
import { given } from '../src/modules/given.js';
import { snippet, stages } from '../src/modules/pipelineConfig.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const content = JSON.parse(read('src/data/content.json'));
const html = read('index.html');
const workflow = read('.github/workflows/ci.yml');
const answer = createAnswers(content);

test('every pipeline stage on the page exists in the workflow', () => {
  assert.equal(stages.length, 9);
  stages.forEach((stage) => assert.ok(snippet(workflow, stage).split('\n').length > 1, stage.name));
});

test('every action is pinned to a full commit', () => {
  const uses = [...workflow.matchAll(/uses: (\S+)/g)].map(([, name]) => name);
  assert.ok(uses.length > 0);
  uses.forEach((name) => assert.match(name, /@[0-9a-f]{40}$/));
});

test('links into the page point at real sections', () => {
  const answers = ['story', 'game', 'skills', 'projects', 'experience', 'devops', 'headers', 'education', 'awards', 'triage'].flatMap((question) => answer(question).links ?? []);
  const hrefs = [...content.tale, ...answers].map(({ href }) => href).filter((href) => href.startsWith('#'));
  hrefs.forEach((href) => assert.ok(html.includes(`id="${href.slice(1)}"`), href));
});

test('chat states skill levels as listed and does not invent skills', () => {
  assert.match(answer('Do you know Metasploit?').text, /level: basic/);
  assert.match(answer('Bash').text, /level: basic/);
  assert.match(answer('Do you know Kubernetes?').text, /doesn't list/);
  assert.match(answer('devops experience').text, /doesn't list DevOps/);
});

test('chat keeps the phone number private and never shows placeholders', () => {
  assert.match(answer('What is the phone number?').text, /don't share a phone number/);
  ['who is Prince', 'projects', 'scanner', 'bidding', 'contact', 'achievements', 'what is the weather'].forEach((question) => {
    assert.doesNotMatch(answer(question).text, /NEEDS INPUT/);
  });
});

test('unfinished notes never reach the page', () => {
  assert.equal(given('[NEEDS INPUT: repository URL]'), '');
  assert.equal(given(undefined), '');
  assert.equal(given('https://example.com'), 'https://example.com');
  assert.doesNotMatch(html + read('src/data/content.json') + read('public/.well-known/security.txt'), /NEEDS INPUT/);
  // Everything that prints an optional field must go through given().
  const main = read('src/main.js');
  ['project.findings', 'project.limitations', 'project.repo', 'item.need'].forEach((field) => assert.ok(main.includes(`given(${field})`), field));
  assert.doesNotMatch(read('src/modules/terminal.js'), /NEEDS INPUT/);
});

test('images used by the pipeline and container are pinned by digest', () => {
  const bases = [...read('deploy/Dockerfile').matchAll(/^FROM (\S+)/gm)].map(([, name]) => name);
  const scanners = workflow.match(/ghcr\.io\/\S+/g);
  [...bases, ...scanners].forEach((name) => assert.match(name, /@sha256:[0-9a-f]{64}$/));
});

test('projects come before the game, on the page and in the menu', () => {
  assert.ok(html.indexOf('id="projects"') < html.indexOf('id="trial"'));
  assert.ok(html.indexOf('<a href="#projects">Projects') < html.indexOf('<a href="#trial">Game'));
});

test('the knights only carry skills that are listed', () => {
  const carried = [...html.matchAll(/<b>The \w+<\/b><span>([^<]+)<\/span>/g)].flatMap(([, text]) => text.replace(' triage', '').split(' and '));
  const listed = content.skills.flatMap((group) => group.items);
  assert.equal(carried.length, 5);
  carried.forEach((name) => assert.ok(listed.includes(name), name));
});

test('no phone number appears in the page or its content', () => {
  assert.doesNotMatch(html + read('src/data/content.json'), /\+?\d{2}[\s-]?\d{10}|\b\d{10}\b/);
});

test('game rounds highlight a line that exists', () => {
  content.trial.forEach((round) => assert.ok(round.code[round.line - 1]?.trim(), round.where));
});
