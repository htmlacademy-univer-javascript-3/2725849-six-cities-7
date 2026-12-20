import { Fragment, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { NewReview } from '../../types/review';

const MIN_REVIEW_LENGTH = 50;
const MAX_REVIEW_LENGTH = 300;
const RATINGS = [
  { value: 5, label: 'perfect' },
  { value: 4, label: 'good' },
  { value: 3, label: 'not bad' },
  { value: 2, label: 'badly' },
  { value: 1, label: 'terribly' },
];

type ReviewFormProps = {
  onSubmit: (review: NewReview) => Promise<void>;
};

function ReviewForm({ onSubmit }: ReviewFormProps): JSX.Element {
  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const submitting = useRef(false);
  const commentLength = comment.trim().length;
  const isReady = rating !== null && commentLength >= MIN_REVIEW_LENGTH && commentLength <= MAX_REVIEW_LENGTH;

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    if (!isReady || rating === null || submitting.current) {
      return;
    }

    submitting.current = true;
    setIsSubmitting(true);
    setError('');

    void onSubmit({ comment: comment.trim(), rating })
      .then(() => {
        setComment('');
        setRating(null);
      })
      .catch(() => setError('Could not submit your review. Please try again.'))
      .finally(() => {
        submitting.current = false;
        setIsSubmitting(false);
      });
  }

  return (
    <form className="reviews__form form" onSubmit={handleSubmit} aria-busy={isSubmitting}>
      <label className="reviews__label form__label" htmlFor="review">Your review</label>
      <div className="reviews__rating-form form__rating" role="radiogroup" aria-label="Rating">
        {RATINGS.map(({ value, label }) => {
          const inputId = `${value}-stars`;

          return (
            <Fragment key={value}>
              <input
                className="form__rating-input visually-hidden"
                name="rating"
                value={value}
                id={inputId}
                type="radio"
                checked={rating === value}
                disabled={isSubmitting}
                onChange={() => setRating(value)}
              />
              <label htmlFor={inputId} className="reviews__rating-label form__rating-label" title={label}>
                <svg className="form__star-image" width="37" height="33" aria-hidden="true">
                  <use xlinkHref="#icon-star"></use>
                </svg>
                <span className="visually-hidden">{label}</span>
              </label>
            </Fragment>
          );
        })}
      </div>
      <textarea
        className="reviews__textarea form__textarea"
        id="review"
        name="review"
        placeholder="Tell how was your stay, what you like and what can be improved"
        value={comment}
        aria-invalid={commentLength > MAX_REVIEW_LENGTH}
        disabled={isSubmitting}
        onChange={(event) => setComment(event.target.value)}
      />
      {error && <p role="alert">{error}</p>}
      <div className="reviews__button-wrapper">
        <p className="reviews__help">
          To submit review please make sure to set <span className="reviews__star">rating</span> and describe your
          stay in <b className="reviews__text-amount">{MIN_REVIEW_LENGTH} to {MAX_REVIEW_LENGTH} characters</b>.
        </p>
        <button className="reviews__submit form__submit button" type="submit" disabled={!isReady || isSubmitting}>Submit</button>
      </div>
    </form>
  );
}

export default ReviewForm;
