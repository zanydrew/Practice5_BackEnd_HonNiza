import { useEffect, useState } from 'react';
import axios from 'axios';

export default function ArticleFilterByJournalist() {
  const [articles, setArticles] = useState([]);
  const [journalists, setJournalists] = useState([]);
  const [selectedJournalist, setSelectedJournalist] = useState('');

  // Fetch all articles and journalists when component mounts
  useEffect(() => {
    fetchArticles();
    fetchJournalists();
  }, []);

  const fetchArticles = async () => {
    try {
      const res = await axios.get('http://localhost:5000/articles');
      setArticles(res.data);
    } catch (err) {
      console.error('Error fetching articles:', err);
    }
  };

  const fetchJournalists = async () => {
    try {
      const res = await axios.get('http://localhost:5000/journalists');
      setJournalists(res.data);
    } catch (err) {
      console.error('Error fetching journalists:', err);
    }
  };

  const handleApplyFilters = async () => {
    if (!selectedJournalist) {
      fetchArticles(); // If no filter is selected, load all articles
      return;
    }

    try {
      // Axios GET request matching backend sub-resource specifications
      const res = await axios.get(`http://localhost:5000/journalists/${selectedJournalist}/articles`);
      setArticles(res.data);
    } catch (err) {
      console.error('Error filtering articles by journalist:', err);
    }
  };

  const handleResetFilters = () => {
    setSelectedJournalist('');
    fetchArticles();
  };

  return (
    <div>
      <h2>Articles By Journalist</h2>
      <div style={{ marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
        <label htmlFor="journalistFilter">Filter by Journalist:</label>
        <select 
          id="journalistFilter"
          value={selectedJournalist}
          onChange={(e) => setSelectedJournalist(e.target.value)}
        >
          <option value="">All Journalists</option>
          {journalists.map(journalist => (
            <option key={journalist.id} value={journalist.id}>
              {journalist.name || `Journalist #${journalist.id}`}
            </option>
          ))}
        </select>

        <button onClick={handleApplyFilters}>Apply Filters</button>
        <button onClick={handleResetFilters}>Reset Filters</button>
      </div>

      <ul>
        {articles.map(article => (
          <li key={article.id} style={{ borderBottom: '1px solid #eee', padding: '8px 0' }}>
            <strong>{article.title}</strong> <br />
            <small>By Journalist #{article.journalistId} | Category #{article.categoryId}</small><br />
            <button disabled>Delete</button>
            <button disabled>Update</button>
            <button disabled>View</button>
          </li>
        ))}
      </ul>
      {articles.length === 0 && <p>No articles found for this journalist.</p>}
    </div>
  );
}