import { writeups } from '../data/writeupsData';
import { siteMeta } from '../data/archiveData';

export const pageTitles = new Map<string, string>([
  ['/', siteMeta.homeTitle],
  ['/lab', siteMeta.homeTitle],
  ['/projects', siteMeta.projectsTitle],
  ['/writeups', siteMeta.writeupsTitle],
]);

for (const writeup of writeups) {
  pageTitles.set(`/writeups/${writeup.slug}`, `${writeup.title} | Mohammad Favas S`);
}
