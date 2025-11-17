import { Link } from 'react-router-dom';

function HeaderLog() {
  return (
    <div className="relative z-10 bg-black text-white px-6 py-4 flex justify-between items-center">
      <Link to="/" className="text-xl font-bold">WearHaus</Link>
      <div className="flex items-center">
        <span className="mr-2">?</span>
        <span>Help</span>
      </div>
    </div>
  );
}

export default HeaderLog;