'use client';

import { motion, useDragControls } from 'framer-motion';
import { GripVertical } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { moveItem } from '@/lib/content';
import type { ContentItem } from '@/types/content';
import { ContentCard } from './ContentCard';

/** Finds the id of another card underneath a viewport coordinate. */
function cardAt(x: number, y: number, self: string): string | null {
  for (const element of document.elementsFromPoint(x, y)) {
    const id = element.closest<HTMLElement>('[data-card-id]')?.dataset.cardId;
    if (id && id !== self) return id;
  }
  return null;
}

interface CardProps {
  item: ContentItem;
  isTarget: boolean;
  onHover: (id: string | null) => void;
  onDrop: (from: string, to: string) => void;
  onStep: (id: string, step: number) => void;
}

function SortableCard({ item, isTarget, onHover, onDrop, onStep }: CardProps) {
  const { t } = useTranslation();
  const controls = useDragControls();
  const [dragging, setDragging] = useState(false);

  const handle = (
    <button
      type="button"
      data-handle={item.id}
      aria-label={t('card.reorder', { title: item.title })}
      className="icon-btn cursor-grab touch-none bg-black/70 text-white hover:bg-black active:cursor-grabbing"
      onPointerDown={(e) => {
        e.preventDefault();
        controls.start(e);
      }}
      onKeyDown={(e) => {
        const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1, Home: -Infinity }[e.key];
        if (step === undefined) return;
        e.preventDefault();
        onStep(item.id, step);
      }}
    >
      <GripVertical className="size-5" aria-hidden />
    </button>
  );

  return (
    <motion.li
      layout
      data-card-id={item.id}
      drag
      dragControls={controls}
      dragListener={false}
      dragSnapToOrigin
      dragMomentum={false}
      whileDrag={{ scale: 1.04, rotate: 1 }}
      onDragStart={() => setDragging(true)}
      onDrag={(event) => {
        const { clientX, clientY } = event as PointerEvent;
        onHover(cardAt(clientX, clientY, item.id));
      }}
      onDragEnd={(event) => {
        const { clientX, clientY } = event as PointerEvent;
        const target = cardAt(clientX, clientY, item.id);
        setDragging(false);
        onHover(null);
        if (target) onDrop(item.id, target);
      }}
      className={`relative rounded-2xl ${dragging ? 'z-20 opacity-90' : 'z-0'} ${isTarget ? 'ring-4 ring-accent' : ''}`}
    >
      <ContentCard item={item} handle={handle} />
    </motion.li>
  );
}

/** A responsive grid whose cards can be rearranged by pointer, touch or keyboard. */
export function SortableGrid({ items, onReorder }: { items: ContentItem[]; onReorder: (ids: string[]) => void }) {
  const { t } = useTranslation();
  const [target, setTarget] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const refocus = useRef<string | null>(null);
  const list = useRef<HTMLUListElement>(null);
  const ids = items.map((item) => item.id);

  // Moving a DOM node can drop focus, so restore it after a keyboard move.
  useEffect(() => {
    if (!refocus.current) return;
    list.current?.querySelector<HTMLElement>(`[data-handle="${CSS.escape(refocus.current)}"]`)?.focus();
    refocus.current = null;
  });

  const move = (from: number, to: number) => {
    if (from === to) return;
    onReorder(moveItem(ids, from, to));
    setAnnouncement(t('card.moved', { title: items[from].title, position: to + 1, total: items.length }));
  };

  return (
    <>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <ul ref={list} className="card-grid">
        {items.map((item) => (
          <SortableCard
            key={item.id}
            item={item}
            isTarget={target === item.id}
            onHover={setTarget}
            onDrop={(from, to) => move(ids.indexOf(from), ids.indexOf(to))}
            onStep={(id, step) => {
              const from = ids.indexOf(id);
              refocus.current = id;
              move(from, Math.min(Math.max(from + step, 0), ids.length - 1));
            }}
          />
        ))}
      </ul>
    </>
  );
}
