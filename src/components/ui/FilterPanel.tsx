
'use client';

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import {
  SlidersHorizontal,
  ChevronDown,
  X,
  RotateCcw,
} from 'lucide-react';

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'motion/react';

import { AnimatedSurface } from './AnimatedSurface';
import { Select } from '@/components/ui/primitives';

type FilterPanelProps = {
  title?: string;
  buttonLabel?: string;
  activeCount?: number;
  children: ReactNode;
  onOpen?: () => void;
  onApply: () => void;
  onReset: () => void;
  applyDisabled?: boolean;
};

export function FilterPanel({
  title = 'Filters',
  buttonLabel = 'Filters',
  activeCount = 0,
  children,
  onOpen,
  onApply,
  onReset,
  applyDisabled = false,
}: FilterPanelProps) {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;

    function handleOutside(event: PointerEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.getElementById(panelId)?.scrollIntoView({ block: 'nearest' });
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, panelId]);

  function closePanel() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div
      ref={containerRef}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      className="relative w-full min-w-0 sm:ml-auto sm:w-auto sm:shrink-0"
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => {
          if (!open) onOpen?.();
          setOpen(!open);
        }}
        className={`flex h-11 w-full items-center justify-center gap-2
          rounded-control border px-4 text-body-1 font-medium
          transition-[color,transform,background-color,border-color] duration-150 ease-standard
          focus-visible:outline-none focus-visible:ring-2
          focus-visible:ring-accent
          motion-safe:active:scale-[0.98] ${
            open || activeCount > 0
              ? 'border-action bg-action text-white'
              : 'border-hairline bg-surface text-body hover:bg-sunken hover:border-border-strong'
          }`}
      >
        <SlidersHorizontal size={17} />

        <span>{buttonLabel}</span>

        {activeCount > 0 && (
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1 text-xs">
            {activeCount}
          </span>
        )}

        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
        >
          <ChevronDown size={15} />
        </motion.span>
      </button>

      <AnimatePresence>
        {open && (
          <AnimatedSurface
            id={panelId}
            role="region"
            aria-label={title}
            className="relative z-20 mt-3 sm:absolute sm:right-0 sm:top-full
              w-full sm:max-h-[min(70dvh,36rem)] sm:w-[340px] sm:overflow-y-auto
              origin-top-right rounded-panel border
              border-hairline bg-surface p-3 shadow-xl sm:p-5"
          >
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-h4 text-heading">
                  {title}
                </h3>

                <p className="mt-1 text-body-2 text-muted">
                  Refine your results
                </p>
              </div>

              <button
                type="button"
                aria-label="Close filters"
                onClick={closePanel}
                className="rounded-control p-2 text-muted
                  transition-colors hover:bg-sunken
                  hover:text-heading"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              {children}
            </div>

            <div className="mt-5 flex flex-wrap gap-2 border-t border-hairline pt-4">
              <button
                type="button"
                onClick={onReset}
                className="flex flex-1 items-center justify-center
                  gap-2 rounded-control border border-hairline
                  px-2 py-3 text-body-2 font-medium text-body
                  transition-colors hover:bg-sunken"
              >
                <RotateCcw size={14} />
                Reset
              </button>

              <button
                type="button"
                disabled={applyDisabled}
                onClick={() => {
                  onApply();
                  closePanel();
                }}
                className="flex-1 rounded-control bg-action
                  px-2 py-3 text-body-2 font-medium text-white
                  transition-[background-color,transform] duration-150
                  hover:bg-action-hover motion-safe:enabled:active:scale-[0.98]
                  disabled:cursor-not-allowed disabled:opacity-50"
              >
                Apply filters
              </button>
            </div>
          </AnimatedSurface>
        )}
      </AnimatePresence>
    </div>
  );
}

/** A single categorical filter with a separate draft until Apply. */
export function ChoiceFilter<T extends string>({
  label, value, defaultValue, options, onChange,
}: {
  label: string;
  value: T;
  defaultValue: T;
  options: { value: T; label: string; count?: number }[];
  onChange: (value: T) => void;
}) {
  const [draft, setDraft] = useState(value);
  const selected = options.find((option) => option.value === value);

  return (
    <FilterPanel
      title={label + ' filter'}
      buttonLabel={value === 'all' ? 'Filters' : selected?.label}
      activeCount={Number(value !== 'all')}
      onOpen={() => setDraft(value)}
      onApply={() => onChange(draft)}
      onReset={() => {
        setDraft(defaultValue);
        onChange(defaultValue);
      }}
    >
      <Select
        label={label}
        value={draft}
        onChange={(event) => setDraft(event.target.value as T)}
        options={options.map(({ value, label, count }) => ({
          value,
          label: count === undefined ? label : `${label} (${count})`,
        }))}
      />
    </FilterPanel>
  );
}
