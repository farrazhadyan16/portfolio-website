// Alias from vite.config.js: every Simple Icons icon, in a chunk of its own.
import * as SiIcons from 'simple-icons-all';

export default function AnySkillIcon({ name, className }) {
  const Icon = SiIcons[name] ?? SiIcons.default?.[name];
  return Icon ? <Icon className={className} /> : null;
}
