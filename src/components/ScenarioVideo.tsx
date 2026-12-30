import { ArrowRight, ArrowUpRight } from 'lucide-react';
import './scenario-video.css';

type ScenarioVideoProps = {
  sectionId: string;
  videoId: string;
  label: string;
  title: string;
  description: string;
  language: string;
  duration: string;
  watch: string;
  related?: { href: string; label: string };
};

export default function ScenarioVideo({
  sectionId, videoId, label, title, description, language, duration, watch, related,
}: ScenarioVideoProps) {
  const titleId = sectionId + '-title';

  return (
    <section id={sectionId} className="scenario-video" aria-labelledby={titleId}>
      <div className="container scenario-video__grid">
        <div>
          <span className="eyebrow">{label}</span>
          <h2 id={titleId}>{title}</h2>
          <p>{description}</p>
          {related && (
            <a href={related.href}>{related.label}<ArrowRight size={16} aria-hidden /></a>
          )}
        </div>
        <figure>
          <iframe
            src={'https://www.youtube-nocookie.com/embed/' + videoId + '?rel=0'}
            title={title + ' · ' + language}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture; web-share"
            allowFullScreen
          />
          <figcaption>
            <span>{language} · {duration}</span>
            <a href={'https://www.youtube.com/watch?v=' + videoId} target="_blank" rel="noopener noreferrer">
              {watch}<ArrowUpRight size={15} aria-hidden />
            </a>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
