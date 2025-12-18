import { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { collection, getDocs, addDoc, doc, getDoc, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

const StudentDashboard = () => {
  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [activeTab, setActiveTab] = useState('search');
  const [message, setMessage] = useState('');
  const { currentUser, logout } = useAuth();

  useEffect(() => {
    // Real-time listener for books - updates automatically when availability changes
    const unsubscribe = onSnapshot(collection(db, 'books'), (snapshot) => {
      setBooks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    
    fetchIssuedBooks();
    
    return () => unsubscribe();
  }, [currentUser]);

  const fetchBooks = async () => {
    const querySnapshot = await getDocs(collection(db, 'books'));
    setBooks(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const fetchIssuedBooks = async () => {
    if (currentUser?.uid) {
      const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
      if (userDoc.exists()) {
        setIssuedBooks(userDoc.data().issuedBooks || []);
      }
    }
  };

  const requestBook = async (book) => {
    try {
      const docRef = await addDoc(collection(db, 'issueRequests'), {
        bookId: book.id,
        bookTitle: book.title,
        userId: currentUser.uid,
        studentName: currentUser.name,
        studentEmail: currentUser.email,
        status: 'pending',
        requestedAt: new Date().toISOString()
      });
      setMessage(`Request sent for "${book.title}"`);
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error sending request: ' + error.message);
    }
  };

  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Student Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {currentUser?.name}</span>
          <button onClick={logout} className="btn-logout">Logout</button>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button 
          className={activeTab === 'search' ? 'active' : ''} 
          onClick={() => setActiveTab('search')}
        >
          Search Books
        </button>
        <button 
          className={activeTab === 'history' ? 'active' : ''} 
          onClick={() => { setActiveTab('history'); fetchIssuedBooks(); }}
        >
          My Issued Books ({issuedBooks.length})
        </button>
      </nav>

      {message && <div className="success-message">{message}</div>}

      {activeTab === 'search' && (
        <div className="tab-content">
          <div className="search-section">
            <input
              type="text"
              placeholder="Search by title or author..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="books-grid">
            {filteredBooks.map(book => (
              <div key={book.id} className="book-card">
                {book.imageUrl && (
                  <div className="book-image">
                    <img src={book.imageUrl} alt={book.title} />
                  </div>
                )}
                <h3>{book.title}</h3>
                <p><strong>Author:</strong> {book.author}</p>
                <p><strong>ISBN:</strong> {book.isbn}</p>
                <p className={book.available > 0 ? 'available' : 'unavailable'}>
                  {book.available > 0 ? `Available: ${book.available}` : 'Not Available'}
                </p>
                {book.available > 0 && (
                  <button 
                    onClick={() => requestBook(book)} 
                    className="btn-primary"
                  >
                    Issue Book
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="tab-content">
          <h2>My Issued Books History</h2>
          {issuedBooks.length === 0 ? (
            <p className="no-data">No books issued yet</p>
          ) : (
            <div className="history-list">
              {issuedBooks.map((book, index) => (
                <div key={index} className={`history-card ${book.returnedAt ? 'returned' : 'active-issue'}`}>
                  {book.bookImage && (
                    <div className="history-book-image">
                      <img src={book.bookImage} alt={book.bookTitle} />
                    </div>
                  )}
                  <div className="history-info">
                    <h3>{book.bookTitle}</h3>
                    <div className="history-details">
                      <p><strong>Issued on:</strong> {new Date(book.issuedAt).toLocaleDateString()}</p>
                      {book.returnedAt ? (
                        <p><strong>Returned on:</strong> {new Date(book.returnedAt).toLocaleDateString()}</p>
                      ) : (
                        <p className="status-badge active">Currently Issued</p>
                      )}
                    </div>
                  </div>
                  <span className={`history-status ${book.returnedAt ? 'returned' : 'issued'}`}>
                    {book.returnedAt ? 'Returned' : 'Issued'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
