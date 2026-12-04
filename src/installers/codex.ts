import * as fs from 'fs';
import * as path from 'path';

/** Install a complete skill directory without modifying the target project's AGENTS.md. */
export function installCodexSkill(sourceSkillDir: string, projectDir: string, skillName: string, force = false): string {
  const resolvedProject = path.resolve(projectDir);
  if (!fs.existsSync(resolvedProject) || !fs.statSync(resolvedProject).isDirectory()) {
    throw new Error(`Target project directory not found: ${resolvedProject}`);
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(skillName) || skillName.length > 64) {
    throw new Error(`Invalid Codex skill name: ${skillName}`);
  }
  const source = path.resolve(sourceSkillDir);
  if (!fs.existsSync(path.join(source, 'SKILL.md')) || !fs.statSync(path.join(source, 'SKILL.md')).isFile()) {
    throw new Error(`Source skill is missing SKILL.md: ${source}`);
  }
  const destination = path.join(resolvedProject, '.agents', 'skills', skillName);
  if (fs.existsSync(destination) && fs.realpathSync(source) === fs.realpathSync(destination)) return destination;
  if (source.startsWith(destination + path.sep) || destination.startsWith(source + path.sep)) {
    throw new Error('Source skill and installation destination must not contain one another.');
  }
  if (fs.existsSync(destination)) {
    if (!force) throw new Error(`Skill already exists. Refusing to overwrite: ${destination} (use --force to replace it)`);
    fs.rmSync(destination, { recursive: true, force: true });
  }

  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.cpSync(sourceSkillDir, destination, { recursive: true });
  return destination;
}

export function codexUserSkillsDirectory(): string | null {
  const homeDir = process.env.USERPROFILE || process.env.HOME;
  return homeDir ? path.join(homeDir, '.agents', 'skills') : null;
}
