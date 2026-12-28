import { skillsData } from '@/app/utils/data/skills';
import Icon from '@/app/components/Icon/Icon';

import styles from './Skills.module.scss';

export default function Skills() {
  return (
    <ul className={`${styles.board} pop`}>
      {skillsData.map((skill) => (
        <li key={skill.name} className='flood'>
          <Icon name={skill.icon} />
          {skill.name}
        </li>
      ))}
    </ul>
  );
}
