import { useAuth } from '../context/AuthContext';
import LibrarianDashboard from './LibrarianDashboard';
import StudentDashboard from './StudentDashboard';

const Dashboard = () => {
  const { userRole } = useAuth();

  if (userRole === 'librarian') {
    return <LibrarianDashboard />;
  }
  
  return <StudentDashboard />;
};

export default Dashboard;

