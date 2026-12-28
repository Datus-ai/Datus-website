import ScenarioVideo from '../../components/ScenarioVideo';
import { useCurrentPath, useHref, useT } from '../../i18n/LocaleContext';
import { LAKESHORE_VIDEO_UI } from '../../i18n/ui';
import { DEMO_COPY, VIDEOS, type DemoName } from './content';

export default function LakeshoreDemo({ video }: { video: DemoName }) {
  const { id, duration, template } = VIDEOS[video];
  const copy = useT(DEMO_COPY)[video];
  const ui = useT(LAKESHORE_VIDEO_UI);
  const path = useCurrentPath();
  const href = useHref();

  return (
    <ScenarioVideo
      sectionId="lakeshore-demo"
      videoId={id}
      duration={duration}
      title={copy.title}
      description={copy.description}
      label={ui.label}
      language={ui.language}
      watch={ui.watch}
      related={path !== template ? { href: href(template) + '#demo', label: copy.link } : undefined}
    />
  );
}
