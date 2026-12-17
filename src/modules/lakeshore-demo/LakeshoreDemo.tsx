import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useCurrentPath, useHref, useT } from '../../i18n/LocaleContext';
import { LAKESHORE_VIDEO_UI } from '../../i18n/ui';
import { DEMO_COPY, VIDEOS, type DemoName } from './content';
import './style.css';

export default function LakeshoreDemo({ video }: { video: DemoName }) {
  const { id, duration, template } = VIDEOS[video];
  const copy = useT(DEMO_COPY)[video];
  const ui = useT(LAKESHORE_VIDEO_UI);
  const path = useCurrentPath();
  const href = useHref();

  return (
    <section id="lakeshore-demo" className="lakeshore-demo" aria-labelledby="lakeshore-demo-title">
      <div className="container lakeshore-demo__grid">
        <div>
          <span className="eyebrow">{ui.label}</span>
          <h2 id="lakeshore-demo-title">{copy.title}</h2>
          <p>{copy.description}</p>
          {path !== template && (
            <a href={href(template) + '#demo'}>{copy.link}<ArrowRight size={16} aria-hidden /></a>
          )}
        </div>
        <figure>
          <iframe
            src={'https://www.youtube-nocookie.com/embed/' + id + '?rel=0'}
            title={copy.title + ' · ' + ui.language}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture; web-share"
            allowFullScreen
          />
          <figcaption>
            <span>{ui.language} · {duration}</span>
            <a href={'https://www.youtube.com/watch?v=' + id} target="_blank" rel="noopener noreferrer">
              {ui.watch}<ArrowUpRight size={15} aria-hidden />
            </a>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
