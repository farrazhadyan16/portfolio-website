import { lazy, Suspense } from 'react';
import {
  SiDart, SiDocker, SiExpress, SiFastapi, SiFlask, SiFlutter, SiGit, SiGitea,
  SiGo, SiGrafana, SiJavascript, SiLaravel, SiLinux, SiMysql, SiNginx,
  SiNodedotjs, SiPhp, SiPostgresql, SiPython, SiReact, SiRedis, SiTailscale,
  SiTailwindcss, SiTraefikproxy, SiTypescript, SiVuedotjs,
} from 'react-icons/si';
import { FaCircleNodes, FaExpand, FaInfinity, FaListCheck, FaRobot } from 'react-icons/fa6';

// Icons used on the site today. Any other Simple Icons name entered in the
// admin panel still works, but makes the browser download the full icon set
// (about 2 MB), so add new names here.
const ICONS = {
  SiDart, SiDocker, SiExpress, SiFastapi, SiFlask, SiFlutter, SiGit, SiGitea,
  SiGo, SiGrafana, SiJavascript, SiLaravel, SiLinux, SiMysql, SiNginx,
  SiNodedotjs, SiPhp, SiPostgresql, SiPython, SiReact, SiRedis, SiTailscale,
  SiTailwindcss, SiTraefikproxy, SiTypescript, SiVuedotjs,
  // For skills without a logo of their own
  FaCircleNodes, FaExpand, FaInfinity, FaListCheck, FaRobot,
};

const AnySkillIcon = lazy(() => import('./AnySkillIcon'));

export default function SkillIcon({ name, className }) {
  const Icon = ICONS[name];
  if (Icon) return <Icon className={className} />;

  return (
    <Suspense fallback={null}>
      <AnySkillIcon name={name} className={className} />
    </Suspense>
  );
}
