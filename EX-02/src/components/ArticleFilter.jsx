import { useEffect, useState } from 'react';
import axios from 'axios';

export default function ArticleFilter() {
  const [articles, setArticles] = useState([]);
  const [journalists, setJournalists] = useState([]);
  const [categories, setCategories] = useState([]);

  // Selection state management
  const [selectedJournalist, setSelectedJournalist] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Fetch all articles, journalists, and categories when component mounts
  useEffect(() => {
    fetchArticles();
    fetchJournalists();
    fetchCategories();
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

  const fetchCategories = async () => {
    try {
      const res = await axios.get('http://localhost:5000/categories');
      setCategories(res.data);
    } catch (err) {
      console.error('Error fetching categories:', err);
    }
  };

  const handleApplyFilters = async () => {
    try {
      // Scenario A: Both filters are picked -> Fetch one resource, evaluate the other on the client (Q4 Bonus)
      if (selectedJournalist && selectedCategory) {
        const res = await axios.get(`http://localhost:5000/journalists/${selectedJournalist}/articles`);
        const journalistArticles = res.data;
        const combinedResult = journalistArticles.filter(
          article => String(article.categoryId) === String(selectedCategory)
        );
        setArticles(combinedResult);
      } 
      // Scenario B: Only Journalist filter is picked
      else if (selectedJournalist) {
        const res = await axios.get(`http://localhost:5000/journalists/${selectedJournalist}/articles`);
        setArticles(res.data);
      } 
      // Scenario C: Only Category filter is picked
      else if (selectedCategory) {
        const res = await axios.get(`http://localhost:5000/categories/${selectedCategory}/articles`);
        setArticles(res.data);
      } 
      // Scenario D: No options selected -> Fallback to everything
      else {
        fetchArticles();
      }
    } catch (err) {
      console.error('Error applying coordinated filters:', err);
    }
  };

  const handleResetFilters = () => {
    setSelectedJournalist('');
    setSelectedCategory('');
    fetchArticles();
  };

  return (
    <div>
      <h2>Combined Article Filter</h2>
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

        <label htmlFor="categoryFilter">Filter by Category:</label>
        <select 
          id="categoryFilter"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map(category => (
            <option key={category.id} value={category.id}>
              {category.name || `Category #${category.id}`}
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
      {articles.length === 0 && <p>No articles match the chosen criteria.</p>}
    </div>
  );
}