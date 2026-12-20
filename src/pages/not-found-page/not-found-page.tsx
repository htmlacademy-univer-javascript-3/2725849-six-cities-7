import { Link } from 'react-router-dom';
import Header from '../../components/header/header';
import { AppRoute } from '../../const';

function NotFoundPage(): JSX.Element {
  return (
    <div className="page page--gray">
      <Header />
      <main className="page__main container" style={{ textAlign: 'center', padding: '50px 20px' }}>
        <h1>404 Not Found</h1>
        <p>Page does not exist</p>
        <Link to={AppRoute.Main} style={{ color: 'blue', textDecoration: 'underline' }}>Go back to Main page</Link>
      </main>
    </div>
  );
}

export default NotFoundPage;
