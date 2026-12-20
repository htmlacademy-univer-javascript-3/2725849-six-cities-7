import classNames from 'classnames';
import { useId, useRef, useState } from 'react';
import { SORT_OPTIONS } from '../../const';
import type { SortOption } from '../../const';
import './sort-options.css';

type SortOptionsProps = {
  value: SortOption;
  onChange: (value: SortOption) => void;
};

function SortOptions({ value, onChange }: SortOptionsProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const optionsId = useId();
  const toggleButton = useRef<HTMLButtonElement>(null);

  function handleSelect(option: SortOption): void {
    onChange(option);
    setIsOpen(false);
    toggleButton.current?.focus();
  }

  return (
    <div className="places__sorting">
      <span className="places__sorting-caption">Sort by</span>{' '}
      <button
        className="button places__sorting-type"
        type="button"
        aria-label={`Sort by: ${value}`}
        aria-expanded={isOpen}
        aria-controls={optionsId}
        ref={toggleButton}
        onClick={() => setIsOpen((open) => !open)}
      >
        {value}
        <svg className="places__sorting-arrow" width="7" height="4" aria-hidden="true">
          <use xlinkHref="#icon-arrow-select"></use>
        </svg>
      </button>
      <ul
        className={classNames('places__options places__options--custom', { 'places__options--opened': isOpen })}
        id={optionsId}
        hidden={!isOpen}
      >
        {SORT_OPTIONS.map((option) => (
          <li key={option} className={classNames('places__option', { 'places__option--active': value === option })}>
            <button
              className="button places__option-button"
              type="button"
              aria-pressed={value === option}
              onClick={() => handleSelect(option)}
            >
              {option}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default SortOptions;
