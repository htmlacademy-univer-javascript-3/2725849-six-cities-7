import './spinner.css';

type SpinnerProps = {
  message?: string;
};

function Spinner({ message = 'Loading offers…' }: SpinnerProps): JSX.Element {
  return (
    <div className="loading-spinner" role="status">
      <span className="loading-spinner__circle" aria-hidden="true"></span>
      <span>{message}</span>
    </div>
  );
}

export default Spinner;
