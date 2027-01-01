import { useEffect, useRef, useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa6';
import styles from '../styles/components.module.css';
import { resolveMediaUrl } from '../utils/media';

// One picture fills the dialog. Several are shown one at a time, with arrows,
// dots, arrow keys, and swiping (the track is a scroll-snap container).
export default function ProjectGallery({ title, urls }) {
  const trackRef = useRef(null);
  const [current, setCurrent] = useState(0);
  const hasSeveral = urls.length > 1;

  const goTo = (index) => {
    const track = trackRef.current;
    track?.scrollTo({ left: index * track.clientWidth });
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (track?.clientWidth) setCurrent(Math.round(track.scrollLeft / track.clientWidth));
  };

  useEffect(() => {
    if (!hasSeveral) return;

    const handleKeyDown = (e) => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const track = trackRef.current;
      track?.scrollBy({ left: step * track.clientWidth });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasSeveral]);

  return (
    <div className={styles.gallery}>
      <div className={styles.galleryTrack} ref={trackRef} onScroll={hasSeveral ? handleScroll : undefined}>
        {urls.map((url, i) => (
          <img
            key={url}
            src={resolveMediaUrl(url)}
            alt={hasSeveral ? `${title} screenshot ${i + 1} of ${urls.length}` : `${title} screenshot`}
            className={styles.galleryImage}
            decoding="async"
          />
        ))}
      </div>

      {hasSeveral && (
        <>
          <button
            type="button"
            className={`${styles.galleryArrow} ${styles.galleryArrowPrev}`}
            onClick={() => goTo(current - 1)}
            disabled={current === 0}
            aria-label="Previous picture"
          >
            <FaChevronLeft />
          </button>
          <button
            type="button"
            className={`${styles.galleryArrow} ${styles.galleryArrowNext}`}
            onClick={() => goTo(current + 1)}
            disabled={current === urls.length - 1}
            aria-label="Next picture"
          >
            <FaChevronRight />
          </button>
          <div className={styles.galleryDots}>
            {urls.map((url, i) => (
              <button
                key={url}
                type="button"
                className={`${styles.galleryDot} ${i === current ? styles.galleryDotActive : ''}`}
                onClick={() => goTo(i)}
                aria-label={`Show picture ${i + 1} of ${urls.length}`}
                aria-current={i === current}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
