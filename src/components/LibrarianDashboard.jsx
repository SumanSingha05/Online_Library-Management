import { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  doc, 
  query,
  where,
  getDoc
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';

const LibrarianDashboard = () => {
  const [books, setBooks] = useState([]);
  const [requests, setRequests] = useState([]);
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [newBook, setNewBook] = useState({ title: '', author: '', isbn: '', quantity: 1, imageUrl: '' });
  const [activeTab, setActiveTab] = useState('books');
  const { currentUser, logout } = useAuth();

  useEffect(() => {
    fetchBooks();
    fetchRequests();
    fetchIssuedBooks();
  }, []);

  const fetchBooks = async () => {
    const querySnapshot = await getDocs(collection(db, 'books'));
    setBooks(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const fetchRequests = async () => {
    const q = query(collection(db, 'issueRequests'), where('status', '==', 'pending'));
    const querySnapshot = await getDocs(q);
    setRequests(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const fetchIssuedBooks = async () => {
    const q = query(collection(db, 'issueRequests'), where('status', '==', 'accepted'));
    const querySnapshot = await getDocs(q);
    setIssuedBooks(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  const addBook = async (e) => {
    e.preventDefault();
    await addDoc(collection(db, 'books'), {
      ...newBook,
      available: parseInt(newBook.quantity),
      quantity: parseInt(newBook.quantity),
      imageUrl: newBook.imageUrl || ''
    });
    setNewBook({ title: '', author: '', isbn: '', quantity: 1, imageUrl: '' });
    fetchBooks();
  };

  const handleRequest = async (request, action) => {
    const requestRef = doc(db, 'issueRequests', request.id);
    
    if (action === 'accept') {
      const bookRef = doc(db, 'books', request.bookId);
      const book = books.find(b => b.id === request.bookId);
      
      if (book && book.available > 0) {
        const issuedAt = new Date().toISOString();
        await updateDoc(bookRef, { available: book.available - 1 });
        await updateDoc(requestRef, { status: 'accepted', acceptedAt: issuedAt });
        
        const userRef = doc(db, 'users', request.userId);
        const userDoc = await getDoc(userRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
          const currentIssuedBooks = userData.issuedBooks || [];
          currentIssuedBooks.push({
            requestId: request.id,
            bookId: request.bookId,
            bookTitle: request.bookTitle,
            bookImage: book.imageUrl || '',
            issuedAt: issuedAt,
            returnedAt: null
          });
          await updateDoc(userRef, { issuedBooks: currentIssuedBooks });
        }
      }
    } else {
      await updateDoc(requestRef, { status: 'rejected' });
    }
    
    fetchRequests();
    fetchIssuedBooks();
    fetchBooks();
  };

  const handleReturn = async (issuedBook) => {
    const returnDate = new Date().toISOString();
    
    const requestRef = doc(db, 'issueRequests', issuedBook.id);
    await updateDoc(requestRef, { status: 'returned', returnedAt: returnDate });
    
    const bookRef = doc(db, 'books', issuedBook.bookId);
    const bookDoc = await getDoc(bookRef);
    if (bookDoc.exists()) {
      await updateDoc(bookRef, { available: bookDoc.data().available + 1 });
    }
    
    const userRef = doc(db, 'users', issuedBook.userId);
    const userDocSnap = await getDoc(userRef);
    if (userDocSnap.exists()) {
      const userData = userDocSnap.data();
      const updatedIssuedBooks = (userData.issuedBooks || []).map(book => {
        if (book.requestId === issuedBook.id || 
            (book.bookId === issuedBook.bookId && !book.returnedAt)) {
          return { ...book, returnedAt: returnDate };
        }
        return book;
      });
      await updateDoc(userRef, { issuedBooks: updatedIssuedBooks });
    }
    
    fetchIssuedBooks();
    fetchBooks();
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Librarian Dashboard</h1>
        <div className="user-info">
          <span>Welcome, {currentUser?.name}</span>
          <button onClick={logout} className="btn-logout">Logout</button>
        </div>
      </header>

      <nav className="dashboard-nav">
        <button 
          className={activeTab === 'books' ? 'active' : ''} 
          onClick={() => setActiveTab('books')}
        >
          Manage Books
        </button>
        <button 
          className={activeTab === 'requests' ? 'active' : ''} 
          onClick={() => setActiveTab('requests')}
        >
          Issue Requests ({requests.length})
        </button>
        <button 
          className={activeTab === 'issued' ? 'active' : ''} 
          onClick={() => setActiveTab('issued')}
        >
          Issued Books ({issuedBooks.length})
        </button>
      </nav>

      {activeTab === 'books' && (
        <div className="tab-content">
          <div className="add-book-section">
            <h2>Add New Book</h2>
            <form onSubmit={addBook} className="add-book-form">
              <input
                type="text"
                placeholder="Book Title"
                value={newBook.title}
                onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Author"
                value={newBook.author}
                onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="ISBN"
                value={newBook.isbn}
                onChange={(e) => setNewBook({ ...newBook, isbn: e.target.value })}
                required
              />
              <input
                type="number"
                placeholder="Quantity"
                value={newBook.quantity}
                onChange={(e) => setNewBook({ ...newBook, quantity: e.target.value })}
                min="1"
                required
              />
              <input
                type="url"
                placeholder="Image URL (optional)"
                value={newBook.imageUrl}
                onChange={(e) => setNewBook({ ...newBook, imageUrl: e.target.value })}
              />
              <button type="submit" className="btn-primary">Add Book</button>
            </form>
          </div>

          <div className="books-list">
            <h2>All Books</h2>
            <div className="books-grid">
              {books.map(book => (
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
                    Available: {book.available} / {book.quantity}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="tab-content">
          <h2>Pending Issue Requests</h2>
          {requests.length === 0 ? (
            <p className="no-data">No pending requests</p>
          ) : (
            <div className="requests-list">
              {requests.map(request => (
                <div key={request.id} className="request-card">
                  <div className="request-info">
                    <h3>{request.bookTitle}</h3>
                    <p><strong>Requested by:</strong> {request.studentName}</p>
                    <p><strong>Email:</strong> {request.studentEmail}</p>
                    <p><strong>Date:</strong> {new Date(request.requestedAt).toLocaleDateString()}</p>
                  </div>
                  <div className="request-actions">
                    <button 
                      onClick={() => handleRequest(request, 'accept')} 
                      className="btn-accept"
                    >
                      Accept
                    </button>
                    <button 
                      onClick={() => handleRequest(request, 'reject')} 
                      className="btn-reject"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'issued' && (
        <div className="tab-content">
          <h2>Currently Issued Books</h2>
          {issuedBooks.length === 0 ? (
            <p className="no-data">No books currently issued</p>
          ) : (
            <div className="requests-list">
              {issuedBooks.map(issued => (
                <div key={issued.id} className="request-card">
                  <div className="request-info">
                    <h3>{issued.bookTitle}</h3>
                    <p><strong>Issued to:</strong> {issued.studentName}</p>
                    <p><strong>Email:</strong> {issued.studentEmail}</p>
                    <p><strong>Issued on:</strong> {new Date(issued.acceptedAt).toLocaleDateString()}</p>
                  </div>
                  <div className="request-actions">
                    <button 
                      onClick={() => handleReturn(issued)} 
                      className="btn-return"
                    >
                      Mark as Returned
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LibrarianDashboard;
