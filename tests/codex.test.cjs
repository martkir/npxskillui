const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const jiti = require('jiti')(__filename);
const { generateCodexSkill, normalizeCodexSkillName } = jiti('../src/writers/codex-skill.ts');
const { installCodexSkill, codexUserSkillsDirectory } = jiti('../src/installers/codex.ts');
const { normalize } = jiti('../src/normalizer.ts');
const cli = path.resolve(__dirname, '../dist/cli.js');

function workspace(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'skillui-codex-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}
function profile(name = 'Fixture') {
  return normalize(name, [], {
    colors: [{ value: '#123456', frequency: 1, source: 'css' }], fonts: [],
    spacingValues: [4, 8, 16], shadows: [], cssVariables: [], breakpoints: [],
    animations: [], fontSources: [], borderRadii: [], gradients: [], darkModeVars: [],
  }, []);
}
function run(args) {
  return execFileSync(process.execPath, [cli, ...args], {
    encoding: 'utf8', timeout: 30000, stdio: ['ignore', 'pipe', 'pipe'],
  });
}
function fixture(dir) {
  const source = path.join(dir, 'source');
  write(path.join(source, 'style.css'), ':root { --accent: #123456; } body { color: #123456; background: #ffffff; padding: 16px; font-family: system-ui; }');
  return source;
}

test('Codex names meet the 64-character slug constraint without duplicate suffixes', () => {
  assert.equal(normalizeCodexSkillName('My UI!'), 'my-ui-design');
  assert.equal(normalizeCodexSkillName('My Design'), 'my-design');
  for (const name of ['', '你好', 'X'.repeat(100), 'a-'.repeat(100)]) {
    const slug = normalizeCodexSkillName(name);
    assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(slug.length <= 64);
  }
});

test('portable Codex package contains metadata, references and extracted tokens', async t => {
  const dir = workspace(t);
  const result = await generateCodexSkill(profile(), dir, { type: 'local-directory', mode: 'default' });
  const skill = fs.readFileSync(path.join(result.skillDir, 'SKILL.md'), 'utf8');
  assert.match(skill, /^---\nname: fixture-design\ndescription: /);
  assert.match(JSON.parse(skill.split('\n')[2].slice('description: '.length)), /frontend/);
  assert.match(skill, /Preservation constraints/);
  for (const ref of ['references/DESIGN.md', 'references/SOURCE.md', 'tokens/colors.json', 'tokens/spacing.json', 'tokens/typography.json', 'agents/openai.yaml']) {
    assert.ok(fs.existsSync(path.join(result.skillDir, ref)), ref);
  }
  assert.match(fs.readFileSync(path.join(result.skillDir, 'tokens/colors.json'), 'utf8'), /#123456/);
  assert.match(fs.readFileSync(path.join(result.skillDir, 'agents/openai.yaml'), 'utf8'), /\$fixture-design/);
  assert.ok(!fs.existsSync(path.join(result.skillDir, 'CLAUDE.md')));
  assert.doesNotMatch(skill, /`assets\/screens\/`/);
  assert.doesNotMatch(fs.readFileSync(path.join(result.skillDir, 'references/SOURCE.md'), 'utf8'), new RegExp(dir));
});

test('copied ultra references retain working relative screenshot links and omit placeholders', async t => {
  const dir = workspace(t);
  const source = path.join(dir, 'capture');
  write(path.join(source, 'screens/scroll/01.png'), 'fixture image');
  write(path.join(source, 'screenshots/homepage.png'), 'fixture homepage');
  write(path.join(source, 'references/VISUAL_GUIDE.md'), '![frame](../screens/scroll/01.png)');
  write(path.join(source, 'references/LAYOUT.md'), 'Layout evidence');
  write(path.join(source, 'references/ANIMATIONS.md'), 'Install Playwright to enable: animations');
  const result = await generateCodexSkill(profile(), path.join(dir, 'out'), { type: 'url', value: 'https://example.com', mode: 'ultra' }, source);
  const refs = path.join(result.skillDir, 'references');
  for (const file of ['DESIGN.md', 'VISUAL_GUIDE.md']) {
    const content = fs.readFileSync(path.join(refs, file), 'utf8');
    for (const match of content.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
      assert.ok(fs.existsSync(path.resolve(refs, match[1])), `${file}: ${match[1]}`);
    }
  }
  assert.ok(!fs.existsSync(path.join(refs, 'ANIMATIONS.md')));
  assert.match(fs.readFileSync(path.join(result.skillDir, 'SKILL.md'), 'utf8'), /references\/LAYOUT.md/);
  assert.match(fs.readFileSync(path.join(refs, 'SOURCE.md'), 'utf8'), /Screenshots captured: 2/);
});

test('screenshots-only packages advertise their available visual assets', async t => {
  const dir = workspace(t);
  const source = path.join(dir, 'capture');
  write(path.join(source, 'screenshots/homepage.png'), 'fixture image');
  const result = await generateCodexSkill(profile(), path.join(dir, 'out'), { type: 'url', mode: 'default' }, source);
  const skill = fs.readFileSync(path.join(result.skillDir, 'SKILL.md'), 'utf8');
  assert.match(skill, /`assets\/screenshots\/`/);
  assert.doesNotMatch(skill, /`assets\/screens\/`/);
});

test('installer preserves AGENTS.md, rejects collisions and replaces only with force', t => {
  const dir = workspace(t);
  const source = path.join(dir, 'source');
  const project = path.join(dir, 'project');
  write(path.join(source, 'SKILL.md'), 'new skill');
  write(path.join(source, 'assets/image.png'), 'image');
  write(path.join(project, 'AGENTS.md'), 'keep these instructions');
  const installed = installCodexSkill(source, project, 'fixture-design');
  write(path.join(installed, 'stale.txt'), 'old artifact');
  assert.throws(() => installCodexSkill(source, project, 'fixture-design'), /already exists/);
  assert.ok(fs.existsSync(path.join(installed, 'stale.txt')));
  installCodexSkill(source, project, 'fixture-design', true);
  assert.ok(!fs.existsSync(path.join(installed, 'stale.txt')));
  assert.equal(fs.readFileSync(path.join(installed, 'assets/image.png'), 'utf8'), 'image');
  assert.equal(fs.readFileSync(path.join(project, 'AGENTS.md'), 'utf8'), 'keep these instructions');
});

test('invalid source cannot erase an installed skill even with force', t => {
  const dir = workspace(t);
  const installed = path.join(dir, '.agents/skills/fixture-design');
  write(path.join(installed, 'SKILL.md'), 'keep me');
  assert.throws(() => installCodexSkill(path.join(dir, 'missing'), dir, 'fixture-design', true));
  assert.equal(fs.readFileSync(path.join(installed, 'SKILL.md'), 'utf8'), 'keep me');
});

test('installing a skill already at the destination is a harmless no-op', t => {
  const dir = workspace(t);
  const installed = path.join(dir, '.agents/skills/fixture-design');
  write(path.join(installed, 'SKILL.md'), 'keep me');
  assert.equal(installCodexSkill(installed, dir, 'fixture-design', true), installed);
  assert.equal(fs.readFileSync(path.join(installed, 'SKILL.md'), 'utf8'), 'keep me');
});

test('CLI extracts local CSS and installs the full Codex package', t => {
  const dir = workspace(t);
  const source = fixture(dir);
  const project = path.join(dir, 'project');
  fs.mkdirSync(project);
  const output = run(['--dir', source, '--name', 'Fixture', '--target', 'codex', '--out', path.join(dir, 'out'), '--install-to', project]);
  assert.match(output, /fixture-design/);
  const installed = path.join(project, '.agents/skills/fixture-design');
  assert.match(fs.readFileSync(path.join(installed, 'tokens/colors.json'), 'utf8'), /#123456/);
  assert.ok(fs.existsSync(path.join(installed, 'agents/openai.yaml')));
  assert.deepEqual(fs.readdirSync(path.join(dir, 'out')), ['fixture-codex-skill']);
});

test('CLI both target preserves Claude output and generates an independent Codex skill', t => {
  const dir = workspace(t);
  const source = fixture(dir);
  const name = path.basename(dir).toLowerCase();
  const claudeInstall = path.join(process.env.USERPROFILE || os.homedir(), '.claude/skills', `${name}-design`);
  assert.ok(!fs.existsSync(claudeInstall));
  t.after(() => fs.rmSync(claudeInstall, { recursive: true, force: true }));
  run(['--dir', source, '--name', name, '--target', 'both', '--out', path.join(dir, 'out')]);
  assert.ok(fs.existsSync(path.join(dir, 'out', `${name}-design`, 'CLAUDE.md')));
  assert.ok(fs.existsSync(path.join(dir, 'out', `${name}-design`, `${name}-design.skill`)));
  assert.ok(fs.existsSync(path.join(dir, 'out', `${name}-codex-skill`, 'SKILL.md')));
  assert.ok(fs.existsSync(path.join(claudeInstall, 'SKILL.md')));
});

test('CLI defaults to Claude and retains no-skill behavior', t => {
  const dir = workspace(t);
  run(['--dir', fixture(dir), '--name', 'Fixture', '--no-skill', '--out', path.join(dir, 'out')]);
  assert.deepEqual(fs.readdirSync(path.join(dir, 'out')), ['fixture-design']);
  assert.deepEqual(fs.readdirSync(path.join(dir, 'out/fixture-design')), ['DESIGN.md']);
});

test('CLI user installation uses the Codex user skill directory', t => {
  const dir = workspace(t);
  const name = path.basename(dir).toLowerCase();
  const installed = path.join(codexUserSkillsDirectory(), `${name}-design`);
  assert.ok(!fs.existsSync(installed));
  t.after(() => fs.rmSync(installed, { recursive: true, force: true }));
  run(['--dir', fixture(dir), '--name', name, '--target', 'codex', '--install-user', '--out', path.join(dir, 'out')]);
  assert.ok(fs.existsSync(path.join(installed, 'SKILL.md')));
  assert.ok(fs.existsSync(path.join(installed, 'references/DESIGN.md')));
});

test('CLI repository mode clones and scans a local git fixture', t => {
  const dir = workspace(t);
  const source = fixture(dir);
  execFileSync('git', ['init', source], { stdio: 'ignore' });
  execFileSync('git', ['-C', source, 'add', '.']);
  execFileSync('git', ['-C', source, '-c', 'user.name=Test', '-c', 'user.email=test@example.com', 'commit', '-m', 'fixture'], { stdio: 'ignore' });
  run(['--repo', source, '--name', 'Fixture', '--target', 'codex', '--out', path.join(dir, 'out')]);
  assert.match(fs.readFileSync(path.join(dir, 'out/fixture-codex-skill/references/SOURCE.md'), 'utf8'), /Source type: repository/);
});

test('CLI rejects invalid targets and incompatible installation options before extraction', t => {
  const dir = workspace(t);
  for (const args of [['--target', 'unknown'], ['--target', 'claude', '--install-user'], ['--target', 'codex', '--install-user', '--install-to', dir]]) {
    assert.throws(() => run(['--dir', dir, '--out', path.join(dir, 'out'), ...args]), err => {
      assert.equal(err.status, 1);
      assert.match(err.stderr.toString(), /Error:/);
      return true;
    });
  }
  assert.ok(!fs.existsSync(path.join(dir, 'out')));
});
