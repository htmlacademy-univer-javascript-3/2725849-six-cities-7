import { Link } from 'react-router-dom';
import { AppRoute } from '../../const';

function NotFoundPage(): JSX.Element {
  return (
    <div className="page page--gray page--main" style={{ textAlign: 'center', padding: '50px' }}>
      <h1>404 Not Found</h1>
      <p>Page does not exist</p>
      <Link to={AppRoute.Main} style={{ color: 'blue', textDecoration: 'underline' }}>Go back to Main page</Link>
    </div>
  );
}

export default NotFoundPage;
